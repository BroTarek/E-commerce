"use client"

import React from 'react';
import Link from 'next/link';
import { useAppDispatch } from '@/redux/store';
import { addToCart } from '@/redux/thunk';
import { Product } from '@/types';
import StarRating from './StarRating';
import Price from './Price';
import { toast } from 'react-toastify';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import ProductImage from '@/components/ProductImage';

interface AmazonProductCardProps {
    product: Product;
}

const AmazonProductCard = ({ product }: AmazonProductCardProps) => {
    const dispatch = useAppDispatch();
    const requireAuth = useRequireAuth();
    const href = `/product/${product._id}`;

    const handleAddToCart = async () => {
        if (!requireAuth()) return;
        try {
            await dispatch(addToCart({ productId: product._id, color: product.colors?.[0] })).unwrap();
            toast.success(`Added ${product.title} to cart`);
        } catch (message) {
            toast.error(String(message));
        }
    };

    return (
        <div className="bg-white border border-[#DDD] hover:border-[#e77600] group flex flex-col h-full rounded shadow-sm hover:shadow-md transition-all">
            {/* Image */}
            <Link href={href} className="h-64 p-4 flex items-center justify-center bg-white">
                <ProductImage
                    src={product.imageCover}
                    alt={product.title}
                    loading="lazy"
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform duration-300"
                />
            </Link>

            {/* Content */}
            <div className="p-4 flex flex-col flex-1 border-t border-[#DDD]">
                <Link href={href} className="text-sm font-medium text-[#0f1111] line-clamp-2 h-10 mb-1 hover:text-[#C45500]">
                    {product.title}
                </Link>

                <div className="mb-1">
                    <StarRating rating={product.ratingsAverage ?? 0} count={product.ratingsQuantity} />
                </div>

                <div className="mb-2">
                    <Price value={product.price} />
                </div>

                <p className="text-xs text-[#565959] mb-3">
                    {product.quantity > 0 ? 'FREE delivery on eligible orders' : <span className="text-[#B12704]">Currently unavailable</span>}
                </p>

                <button
                    onClick={handleAddToCart}
                    disabled={product.quantity <= 0}
                    className="mt-auto w-full bg-[#FFD814] hover:bg-[#F7CA00] disabled:opacity-50 disabled:cursor-not-allowed border border-[#FCD200] rounded-full py-1.5 text-xs font-medium text-[#0f1111] shadow-sm active:shadow-inner"
                >
                    Add to Cart
                </button>
            </div>
        </div>
    );
};

export default AmazonProductCard;
