'use client';

import React, { useEffect, useRef, useState } from 'react';

export const PLACEHOLDER_IMAGE = '/placeholder.svg';

type ProductImageProps = React.ImgHTMLAttributes<HTMLImageElement> & { src?: string };

/** <img> that falls back to a neutral placeholder when the URL is missing or broken. */
export default function ProductImage({ src, alt = '', ...props }: ProductImageProps) {
  const ref = useRef<HTMLImageElement>(null);
  const [failedSrc, setFailedSrc] = useState<string | null>(null);
  const resolved = !src || failedSrc === src ? PLACEHOLDER_IMAGE : src;

  // An image can fail before React hydrates and attaches onError; catch that case too
  useEffect(() => {
    const img = ref.current;
    if (img && src && img.complete && img.naturalWidth === 0 && resolved !== PLACEHOLDER_IMAGE) {
      setFailedSrc(src);
    }
  }, [src, resolved]);

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      {...props}
      ref={ref}
      src={resolved}
      alt={alt}
      onError={() => {
        if (src && resolved !== PLACEHOLDER_IMAGE) setFailedSrc(src);
      }}
    />
  );
}
