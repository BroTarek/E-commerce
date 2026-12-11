"use client"

import React, { useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { HeartIcon as HeartOutline } from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolid } from '@heroicons/react/24/solid';
import { toast } from 'react-toastify';
import { useProduct } from '@/hooks/useProducts';
import StarRating from '@/components/StarRating';
import Price from '@/components/Price';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { addProductToWishList, addToCart, deleteProductFromWishList } from '@/redux/thunk';
import { selectIsInWishList } from '@/redux/wishListSlice';
import { useRequireAuth } from '@/hooks/useRequireAuth';
import ProductImage from '@/components/ProductImage';

const deliveryDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 2);
    return date.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
};

const ProductDetailsPage = () => {
    const { id } = useParams<{ id: string }>();
    const router = useRouter();
    const dispatch = useAppDispatch();
    const requireAuth = useRequireAuth();
    const { data: product, isLoading, isError } = useProduct(id);
    const inWishList = useAppSelector((state) => selectIsInWishList(state, id));
    const [selectedImage, setSelectedImage] = useState<string | null>(null);
    const [selectedColor, setSelectedColor] = useState<string | null>(null);
    const [busy, setBusy] = useState(false);

    if (isLoading) return <div className="p-20 text-center text-[#565959]">Loading product details...</div>;
    if (isError || !product) {
        return (
            <div className="p-20 text-center">
                <p className="text-red-600 mb-4">Product not found.</p>
                <Link href="/products" className="text-[#007185] hover:underline">Continue shopping</Link>
            </div>
        );
    }

    const gallery = [product.imageCover, ...(product.images ?? [])].filter(Boolean);
    const mainImage = selectedImage ?? product.imageCover;
    const color = selectedColor ?? product.colors?.[0] ?? '';
    const inStock = product.quantity > 0;

    const handleAddToCart = async (thenGoToCart = false) => {
        if (!requireAuth()) return;
        setBusy(true);
        try {
            await dispatch(addToCart({ productId: product._id, color })).unwrap();
            if (thenGoToCart) router.push('/cart');
            else toast.success(`Added ${product.title} to cart`);
        } catch (message) {
            toast.error(String(message));
        } finally {
            setBusy(false);
        }
    };

    const handleToggleWishList = async () => {
        if (!requireAuth()) return;
        try {
            if (inWishList) {
                await dispatch(deleteProductFromWishList(product._id)).unwrap();
                toast.info('Removed from your Wish List');
            } else {
                await dispatch(addProductToWishList(product._id)).unwrap();
                toast.success('Added to your Wish List');
            }
        } catch (message) {
            toast.error(String(message));
        }
    };

    return (
        <div className="bg-white min-h-screen">
            {/* Breadcrumb */}
            {product.category && (
                <div className="max-w-[1500px] mx-auto px-4 lg:px-10 pt-4 text-xs text-[#565959]">
                    <Link href={`/products?category=${product.category._id}`} className="hover:underline hover:text-[#C45500]">
                        {product.category.name}
                    </Link>
                </div>
            )}

            <div className="max-w-[1500px] mx-auto p-4 lg:p-10 flex flex-col lg:flex-row gap-10">
                {/* Left Column: Images */}
                <div className="lg:w-2/5 flex flex-col-reverse lg:flex-row gap-4 lg:self-start lg:sticky lg:top-32">
                    {gallery.length > 1 && (
                        <div className="flex lg:flex-col gap-2 justify-center lg:justify-start">
                            {gallery.map((img, i) => (
                                <button
                                    key={`${img}-${i}`}
                                    onMouseEnter={() => setSelectedImage(img)}
                                    onClick={() => setSelectedImage(img)}
                                    className={`w-12 h-12 border p-1 rounded-sm ${img === mainImage ? 'border-[#e77600] ring-1 ring-[#e77600]' : 'border-[#DDD] hover:border-[#e77600]'}`}
                                >
                                    <ProductImage src={img} alt="" className="w-full h-full object-contain" />
                                </button>
                            ))}
                        </div>
                    )}
                    <div className="flex-1 border border-[#DDD] p-10 rounded-sm">
                        <ProductImage src={mainImage} alt={product.title} className="w-full h-auto object-contain max-h-[500px]" />
                    </div>
                </div>

                {/* Middle Column: Details */}
                <div className="lg:w-2/5 flex flex-col gap-4">
                    <div className="border-b border-[#DDD] pb-4">
                        <h1 className="text-2xl font-bold text-[#0f1111] mb-1">{product.title}</h1>
                        {product.brand?.name && (
                            <p className="text-[#007185] text-sm font-medium">Brand: {product.brand.name}</p>
                        )}
                        <div className="mt-2 flex items-center gap-2">
                            <span className="text-sm">{(product.ratingsAverage ?? 0).toFixed(1)}</span>
                            <StarRating rating={product.ratingsAverage ?? 0} count={product.ratingsQuantity} />
                            {product.sold > 0 && (
                                <span className="text-sm text-[#565959]">| {product.sold.toLocaleString('en-US')} sold</span>
                            )}
                        </div>
                    </div>

                    <div className="py-2">
                        {product.priceAfterDiscount ? (
                            <>
                                <Price value={product.priceAfterDiscount} />
                                <p className="text-sm text-[#565959]">List Price: <span className="line-through">${product.price.toFixed(2)}</span></p>
                            </>
                        ) : (
                            <Price value={product.price} />
                        )}
                        <p className="text-sm text-[#565959] mt-1">FREE Returns</p>
                    </div>

                    {product.colors?.length > 0 && (
                        <div>
                            <p className="text-sm mb-2">Color: <span className="font-bold">{color}</span></p>
                            <div className="flex gap-2 flex-wrap">
                                {product.colors.map((c) => (
                                    <button
                                        key={c}
                                        onClick={() => setSelectedColor(c)}
                                        className={`px-3 py-1 text-sm border rounded-md ${c === color ? 'border-[#e77600] ring-1 ring-[#e77600]' : 'border-[#D5D9D9] hover:bg-[#F7FAFA]'}`}
                                    >
                                        {c}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div className="space-y-2">
                        <h3 className="font-bold text-sm">About this item</h3>
                        <p className="text-sm text-[#0f1111] leading-relaxed whitespace-pre-line">{product.description}</p>
                    </div>
                </div>

                {/* Right Column: Buy Box */}
                <div className="lg:w-1/5">
                    <div className="border border-[#DDD] p-4 rounded-sm flex flex-col gap-4 lg:sticky lg:top-32">
                        <Price value={product.priceAfterDiscount ?? product.price} />
                        <p className="text-sm text-[#565959]">FREE delivery <b>{deliveryDate()}</b></p>

                        {inStock ? (
                            <div className="text-lg text-[#007600] font-medium">
                                In Stock
                                {product.quantity < 10 && (
                                    <span className="block text-sm text-[#B12704]">Only {product.quantity} left in stock.</span>
                                )}
                            </div>
                        ) : (
                            <div className="text-lg text-[#B12704] font-medium">Currently unavailable</div>
                        )}

                        <div className="space-y-2">
                            <button
                                onClick={() => handleAddToCart()}
                                disabled={!inStock || busy}
                                className="w-full bg-[#FFD814] hover:bg-[#F7CA00] disabled:opacity-50 py-2 rounded-full text-sm font-medium shadow-sm transition-colors"
                            >
                                Add to Cart
                            </button>
                            <button
                                onClick={() => handleAddToCart(true)}
                                disabled={!inStock || busy}
                                className="w-full bg-[#FFA41C] hover:bg-[#FA8914] disabled:opacity-50 py-2 rounded-full text-sm font-medium shadow-sm transition-colors"
                            >
                                Buy Now
                            </button>
                        </div>

                        <button
                            onClick={handleToggleWishList}
                            className="flex items-center justify-center gap-2 w-full border border-[#D5D9D9] hover:bg-[#F7FAFA] py-1.5 rounded-md text-sm"
                        >
                            {inWishList ? <HeartSolid className="h-4 w-4 text-[#C45500]" /> : <HeartOutline className="h-4 w-4" />}
                            {inWishList ? 'In your Wish List' : 'Add to Wish List'}
                        </button>

                        <div className="text-xs text-[#565959] flex flex-col gap-1">
                            <div className="flex justify-between gap-2">
                                <span>Returns</span>
                                <span className="text-[#0f1111] text-right">Returnable within 30 days of receipt</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailsPage;
