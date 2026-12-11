'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { selectWishListError, selectWishListProducts, selectWishListStatus } from '@/redux/wishListSlice';
import { addToCart, deleteProductFromWishList, fetchWishListProducts } from '@/redux/thunk';
import { Product } from '@/types';
import StarRating from './StarRating';
import Price from './Price';
import ProductImage from '@/components/ProductImage';

const WishListClient = () => {
  const dispatch = useAppDispatch();
  const products = useAppSelector(selectWishListProducts);
  const status = useAppSelector(selectWishListStatus);
  const error = useAppSelector(selectWishListError);

  useEffect(() => {
    dispatch(fetchWishListProducts());
  }, [dispatch]);

  const handleRemove = async (product: Product) => {
    try {
      await dispatch(deleteProductFromWishList(product._id)).unwrap();
    } catch (message) {
      toast.error(String(message));
      dispatch(fetchWishListProducts());
    }
  };

  const handleMoveToCart = async (product: Product) => {
    try {
      await dispatch(addToCart({ productId: product._id, color: product.colors?.[0] })).unwrap();
      await dispatch(deleteProductFromWishList(product._id)).unwrap();
      toast.success(`Moved ${product.title} to cart`);
    } catch (message) {
      toast.error(String(message));
    }
  };

  const handleClearAll = async () => {
    if (!window.confirm('Remove all items from your Wish List?')) return;
    await Promise.allSettled(products.map((p) => dispatch(deleteProductFromWishList(p._id)).unwrap()));
    dispatch(fetchWishListProducts());
  };

  return (
    <div className="bg-[#EAEDED] min-h-screen py-8">
      <div className="max-w-[1000px] mx-auto px-4">
        <div className="bg-white p-6 shadow-sm rounded-sm">
          <div className="flex justify-between items-end border-b border-[#DDD] pb-2 mb-4">
            <h1 className="text-3xl font-medium text-[#0f1111]">Your Wish List</h1>
            {products.length > 0 && (
              <button type="button" onClick={handleClearAll} className="text-sm text-[#007185] hover:underline">
                Remove all
              </button>
            )}
          </div>

          {status === 'failed' ? (
            <p className="text-red-600">Error: {error}</p>
          ) : products.length === 0 ? (
            status === 'loading' || status === 'idle' ? (
              <p className="text-[#565959]">Loading your Wish List...</p>
            ) : (
              <div className="py-6">
                <p className="text-lg mb-2">Your Wish List is empty.</p>
                <Link href="/products" className="text-sm text-[#007185] hover:text-[#C45500] hover:underline">Discover products</Link>
              </div>
            )
          ) : (
            products.map((product) => (
              <div key={product._id} className="border-b border-[#DDD] py-4 flex flex-col sm:flex-row gap-4 last:border-0">
                <Link href={`/product/${product._id}`} className="w-36 h-36 flex-shrink-0">
                  <ProductImage src={product.imageCover} alt={product.title} className="w-full h-full object-contain" />
                </Link>
                <div className="flex-1 flex flex-col gap-1">
                  <Link href={`/product/${product._id}`} className="text-lg font-medium text-[#007185] hover:text-[#C45500] hover:underline line-clamp-2">
                    {product.title}
                  </Link>
                  <StarRating rating={product.ratingsAverage ?? 0} count={product.ratingsQuantity} />
                  <Price value={product.price} size="sm" />
                  <div className="flex gap-3 mt-2">
                    <button
                      onClick={() => handleMoveToCart(product)}
                      disabled={product.quantity <= 0}
                      className="bg-[#FFD814] hover:bg-[#F7CA00] disabled:opacity-50 border border-[#FCD200] rounded-full px-4 py-1 text-xs font-medium shadow-sm"
                    >
                      Move to Cart
                    </button>
                    <button
                      onClick={() => handleRemove(product)}
                      className="bg-white hover:bg-[#F7FAFA] border border-[#D5D9D9] rounded-full px-4 py-1 text-xs font-medium shadow-sm"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default WishListClient;
