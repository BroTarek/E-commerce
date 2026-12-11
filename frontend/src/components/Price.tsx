interface PriceProps {
  value: number;
  size?: 'sm' | 'lg';
}

/** Storefront-style price: small "$" and cents, large whole dollars. */
export default function Price({ value, size = 'lg' }: PriceProps) {
  const [whole, cents] = value.toFixed(2).split('.');
  const big = size === 'lg' ? 'text-2xl' : 'text-xl';
  return (
    <span className="inline-flex items-start gap-0.5 text-[#0f1111]">
      <span className="text-xs font-medium mt-1">$</span>
      <span className={`${big} font-bold leading-none`}>{Number(whole).toLocaleString('en-US')}</span>
      <span className="text-xs font-medium mt-1">{cents}</span>
    </span>
  );
}
