import { Suspense } from 'react';
import ProductsPage from '@/components/ProductsPage';

export default function Page() {
  // ProductsPage reads the query string (useSearchParams), which needs a Suspense boundary
  return (
    <Suspense fallback={<div className="p-10 text-center text-[#565959]">Loading results...</div>}>
      <ProductsPage />
    </Suspense>
  );
}
