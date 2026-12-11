"use client"

import React from 'react';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useProducts } from '@/hooks/useProducts';
import { useCategories } from '@/hooks/useCategories';
import AmazonProductCard from './AmazonProductCard';
import StarRating from './StarRating';

const PAGE_SIZE = 12;

const SORT_OPTIONS = [
  { label: 'Newest Arrivals', value: '-createdAt' },
  { label: 'Price: Low to High', value: 'price' },
  { label: 'Price: High to Low', value: '-price' },
  { label: 'Best Selling', value: '-sold' },
  { label: 'Avg. Customer Review', value: '-ratingsAverage' },
];

const PRICE_RANGES = [
  { label: 'Under $25', min: undefined, max: 25 },
  { label: '$25 to $50', min: 25, max: 50 },
  { label: '$50 to $100', min: 50, max: 100 },
  { label: '$100 to $500', min: 100, max: 500 },
  { label: '$500 & Above', min: 500, max: undefined },
];

const toNumber = (value: string | null) => (value ? Number(value) : undefined);

/**
 * Search results / category browsing. All state lives in the URL:
 *   ?category=<id>&keyword=&sort=&rating=&minPrice=&maxPrice=&page=
 */
const ProductsPage = () => {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { data: categories = [] } = useCategories();

  const categoryId = searchParams.get('category') ?? '';
  const keyword = searchParams.get('keyword') ?? '';
  const sort = searchParams.get('sort') ?? '-createdAt';
  const rating = toNumber(searchParams.get('rating'));
  const minPrice = toNumber(searchParams.get('minPrice'));
  const maxPrice = toNumber(searchParams.get('maxPrice'));
  const page = toNumber(searchParams.get('page')) ?? 1;

  const { data, isLoading, isError, isFetching } = useProducts({
    category: categoryId,
    keyword,
    sort,
    page,
    limit: PAGE_SIZE,
    'ratingsAverage[gte]': rating,
    'price[gte]': minPrice,
    'price[lt]': maxPrice,
  });
  const products = data?.data ?? [];
  const pagination = data?.paginationResult;

  const categoryName = categories.find((c) => c._id === categoryId)?.name;
  const hasFilters = Boolean(categoryId || keyword || rating || minPrice || maxPrice);

  /** Build a URL with some params changed; `undefined` removes a param. Resets paging. */
  const withParams = (changes: Record<string, string | number | undefined>) => {
    const next = new URLSearchParams(searchParams.toString());
    next.delete('page');
    Object.entries(changes).forEach(([key, value]) => {
      if (value === undefined || value === '') next.delete(key);
      else next.set(key, String(value));
    });
    const qs = next.toString();
    return qs ? `${pathname}?${qs}` : pathname;
  };

  const goToPage = (p: number) => {
    const next = new URLSearchParams(searchParams.toString());
    next.set('page', String(p));
    router.push(`${pathname}?${next}`);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filterLink = (active: boolean) =>
    `text-sm cursor-pointer hover:text-[#C45500] ${active ? 'font-bold text-[#0f1111]' : 'text-[#0f1111]'}`;

  return (
    <div className="max-w-[1500px] mx-auto flex gap-6 px-4 py-6 min-h-screen">
      {/* Sidebar - Filters */}
      <aside className="w-[240px] flex-shrink-0 hidden md:block border-r border-gray-300 pr-4">
        <div className="space-y-6">
          <div>
            <h3 className="text-sm font-bold text-[#0f1111] mb-2">Department</h3>
            <ul className="space-y-1">
              <li>
                <Link href={withParams({ category: undefined })} className={filterLink(!categoryId)}>
                  Any Department
                </Link>
              </li>
              {categories.map((cat) => (
                <li key={cat._id} className="ml-3">
                  <Link href={withParams({ category: cat._id })} className={filterLink(cat._id === categoryId)}>
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0f1111] mb-2">Customer Reviews</h3>
            <ul className="space-y-2">
              {[4, 3, 2, 1].map((r) => (
                <li key={r}>
                  <Link
                    href={withParams({ rating: rating === r ? undefined : r })}
                    className={`flex items-center gap-1 group ${rating === r ? 'font-bold' : ''}`}
                  >
                    <StarRating rating={r} />
                    <span className="text-sm text-[#0f1111] group-hover:text-[#C45500]">& Up</span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#0f1111] mb-2">Price</h3>
            <ul className="space-y-1">
              {PRICE_RANGES.map((range) => {
                const active = minPrice === range.min && maxPrice === range.max;
                return (
                  <li key={range.label}>
                    <Link
                      href={withParams(active ? { minPrice: undefined, maxPrice: undefined } : { minPrice: range.min, maxPrice: range.max })}
                      className={filterLink(active)}
                    >
                      {range.label}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>

          {hasFilters && (
            <Link href={pathname} className="block text-sm text-[#007185] hover:text-[#C45500] hover:underline">
              Clear all filters
            </Link>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <section className="flex-1 min-w-0">
        <div className="bg-white border border-[#DDD] p-4 flex flex-wrap gap-2 justify-between items-center mb-4 rounded shadow-sm">
          <div className="text-sm text-[#565959]">
            {isLoading ? 'Searching…' : (
              <>
                {pagination && pagination.numberOfPages > 1
                  ? `${(page - 1) * PAGE_SIZE + 1}-${(page - 1) * PAGE_SIZE + products.length} of `
                  : ''}
                {pagination?.totalResults ?? data?.results ?? 0} results
                {(keyword || categoryName) && (
                  <> for <span className="text-[#C45500] font-bold">&quot;{[keyword, categoryName].filter(Boolean).join(' in ')}&quot;</span></>
                )}
              </>
            )}
          </div>

          <label className="flex items-center gap-2">
            <span className="text-xs text-[#565959]">Sort by:</span>
            <select
              value={sort}
              onChange={(e) => router.push(withParams({ sort: e.target.value }))}
              className="bg-[#F0F2F2] border border-[#D5D9D9] rounded-md px-2 py-1 text-xs focus:ring-1 focus:ring-[#007185] outline-none shadow-sm"
            >
              {SORT_OPTIONS.map((field) => (
                <option key={field.value} value={field.value}>{field.label}</option>
              ))}
            </select>
          </label>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {[...Array(8)].map((_, i) => (
              <div key={i} className="bg-white border border-[#DDD] h-[420px] rounded animate-pulse" />
            ))}
          </div>
        ) : isError ? (
          <div className="bg-white border border-[#DDD] p-12 text-center text-red-600 rounded shadow-sm">
            Failed to load results. Is the backend running?
          </div>
        ) : products.length === 0 ? (
          <div className="bg-white border border-[#DDD] p-12 text-center text-[#565959] rounded shadow-sm">
            <h2 className="text-xl font-bold mb-2">No results found</h2>
            <p className="text-sm text-gray-400">Try checking your spelling or use more general terms</p>
          </div>
        ) : (
          <>
            <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 transition-opacity ${isFetching ? 'opacity-60' : ''}`}>
              {products.map((product) => (
                <AmazonProductCard key={product._id} product={product} />
              ))}
            </div>

            {pagination && pagination.numberOfPages > 1 && (
              <nav className="flex justify-center items-center gap-2 mt-8" aria-label="Pagination">
                <button
                  disabled={!pagination.prev}
                  onClick={() => goToPage(page - 1)}
                  className="px-4 py-2 bg-white border border-[#D5D9D9] rounded-md text-sm disabled:opacity-40 hover:bg-[#F7FAFA]"
                >
                  ‹ Previous
                </button>
                {[...Array(pagination.numberOfPages)].map((_, i) => (
                  <button
                    key={i}
                    onClick={() => goToPage(i + 1)}
                    aria-current={i + 1 === page ? 'page' : undefined}
                    className={`w-10 py-2 border rounded-md text-sm ${i + 1 === page ? 'border-[#0f1111] font-bold bg-white' : 'border-[#D5D9D9] bg-white hover:bg-[#F7FAFA]'}`}
                  >
                    {i + 1}
                  </button>
                ))}
                <button
                  disabled={!pagination.next}
                  onClick={() => goToPage(page + 1)}
                  className="px-4 py-2 bg-white border border-[#D5D9D9] rounded-md text-sm disabled:opacity-40 hover:bg-[#F7FAFA]"
                >
                  Next ›
                </button>
              </nav>
            )}
          </>
        )}
      </section>
    </div>
  );
};

export default ProductsPage;
