"use client"

import React from 'react';
import Link from 'next/link';
import { useCategories } from '@/hooks/useCategories';
import { useProducts } from '@/hooks/useProducts';
import { useAuth } from '@/hooks/useAuth';
import AmazonProductCard from '@/components/AmazonProductCard';
import { Product } from '@/types';
import ProductImage from '@/components/ProductImage';

const ProductRow = ({ title, href, products, loading }: { title: string; href: string; products: Product[]; loading: boolean }) => (
  <section className="bg-white p-5 rounded-sm shadow-sm mt-6">
    <div className="flex items-baseline gap-4 mb-4">
      <h2 className="text-xl font-bold text-[#0f1111]">{title}</h2>
      <Link href={href} className="text-sm text-[#007185] hover:text-[#C45500] hover:underline">See more</Link>
    </div>
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
      {loading
        ? [...Array(5)].map((_, i) => <div key={i} className="h-[420px] bg-gray-100 animate-pulse rounded" />)
        : products.map((p) => <AmazonProductCard key={p._id} product={p} />)}
    </div>
  </section>
);

const HomePage = () => {
  const { isLoggedIn } = useAuth();
  const { data: categories = [], isLoading, isError } = useCategories();
  const bestSellers = useProducts({ sort: '-sold', limit: 5 });
  const topRated = useProducts({ sort: '-ratingsAverage', limit: 5 });

  return (
    <div className="bg-[#EAEDED] min-h-screen pb-10">
      {/* Hero */}
      <div className="relative h-[400px] overflow-hidden bg-gradient-to-br from-[#232F3E] via-[#37475A] to-[#131921]">
        <div className="max-w-[1500px] mx-auto px-8 pt-10 text-white">
          <p className="text-[#FF9900] font-bold uppercase tracking-wider text-sm mb-2">This week only</p>
          <h1 className="text-3xl md:text-4xl font-bold max-w-3xl leading-tight">Deals on electronics, fashion, home and more</h1>
          <Link href="/products" className="inline-block mt-6 bg-[#FFD814] hover:bg-[#F7CA00] text-[#0f1111] px-6 py-2 rounded-full text-sm font-medium shadow">
            Shop all products
          </Link>
        </div>
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#EAEDED]" />
      </div>

      <div className="max-w-[1500px] mx-auto px-4 -mt-28 relative z-10">
        {isError && (
          <div className="bg-white p-6 rounded-sm shadow-sm text-red-600 text-center">
            Could not load the store. Make sure the backend is running and NEXT_PUBLIC_API_URL is set.
          </div>
        )}

        {/* Category Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {isLoading
            ? [...Array(4)].map((_, i) => <div key={i} className="bg-white p-5 h-80 animate-pulse rounded-sm" />)
            : categories.slice(0, isLoggedIn ? 4 : 3).map((cat) => (
              <Link key={cat._id} href={`/products?category=${cat._id}`} className="bg-white p-5 flex flex-col h-80 rounded-sm shadow-sm group">
                <h2 className="text-xl font-bold text-[#0f1111] mb-3">{cat.name}</h2>
                <div className="flex-1 overflow-hidden bg-gray-50">
                  {cat.image ? (
                    <ProductImage src={cat.image} alt={cat.name} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-4xl text-gray-300">{cat.name[0]}</div>
                  )}
                </div>
                <span className="text-sm text-[#007185] mt-4 group-hover:text-[#C45500] group-hover:underline">Shop now</span>
              </Link>
            ))}

          {!isLoggedIn && !isLoading && (
            <div className="bg-white p-5 flex flex-col h-80 rounded-sm shadow-sm">
              <h2 className="text-xl font-bold text-[#0f1111] mb-3">Sign in for your best experience</h2>
              <Link href="/login" className="w-full bg-[#FFD814] hover:bg-[#F7CA00] py-2 rounded-full text-center text-sm font-medium shadow-sm">
                Sign in securely
              </Link>
              <p className="mt-auto text-sm text-[#565959]">
                New here? <Link href="/sign-up" className="text-[#007185] hover:underline">Create an account</Link> to save your cart and Wish List.
              </p>
            </div>
          )}
        </div>

        <ProductRow title="Best Sellers" href="/products?sort=-sold" products={bestSellers.data?.data ?? []} loading={bestSellers.isLoading} />
        <ProductRow title="Top Rated" href="/products?sort=-ratingsAverage" products={topRated.data?.data ?? []} loading={topRated.isLoading} />
      </div>
    </div>
  );
};

export default HomePage;
