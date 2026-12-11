'use client';

import Link from 'next/link';
import { toast } from 'react-toastify';
import { selectCartItemById, selectUpdateStatus } from '@/redux/cartSlice';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { addProductToWishList, removeFromCart, updateCartItemQuantity } from '@/redux/thunk';
import Price from './Price';
import ProductImage from '@/components/ProductImage';

const MAX_QTY = 10;

export default function CartItem({ itemId }: { itemId: string }) {
    const dispatch = useAppDispatch();
    const item = useAppSelector((state) => selectCartItemById(state, itemId));
    const busy = useAppSelector(selectUpdateStatus)[itemId] === 'loading';

    if (!item || !item.product) return null;
    const { product } = item;
    const href = `/product/${product._id}`;
    const maxQty = Math.max(item.quantity, Math.min(MAX_QTY, product.quantity || MAX_QTY));

    const run = async (action: () => Promise<unknown>, success?: string) => {
        try {
            await action();
            if (success) toast.success(success);
        } catch (message) {
            toast.error(String(message));
        }
    };

    const handleQuantityChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const quantity = Number(e.target.value);
        run(() => dispatch(updateCartItemQuantity({ itemId, quantity })).unwrap());
    };

    const handleDelete = () =>
        run(() => dispatch(removeFromCart({ itemId })).unwrap(), `Removed ${product.title}`);

    const handleSaveForLater = () =>
        run(async () => {
            await dispatch(addProductToWishList(product._id)).unwrap();
            await dispatch(removeFromCart({ itemId })).unwrap();
        }, 'Moved to your Wish List');

    return (
        <div className={`border-b border-[#DDD] py-4 flex flex-col md:flex-row gap-4 last:border-0 ${busy ? 'opacity-60 pointer-events-none' : ''}`}>
            <Link href={href} className="w-44 h-44 flex-shrink-0">
                <ProductImage src={product.imageCover} alt={product.title} className="w-full h-full object-contain" />
            </Link>

            <div className="flex-1 flex flex-col gap-1">
                <Link href={href} className="text-lg font-medium text-[#007185] hover:text-[#C45500] hover:underline line-clamp-2">
                    {product.title}
                </Link>
                {product.quantity > 0 ? (
                    <p className="text-xs text-[#007600] font-medium">In Stock</p>
                ) : (
                    <p className="text-xs text-[#B12704] font-medium">Currently unavailable</p>
                )}
                {item.color && <p className="text-xs text-[#0f1111]"><b>Color:</b> {item.color}</p>}
                <p className="text-xs text-[#565959]">Eligible for FREE Shipping & FREE Returns</p>

                <div className="flex flex-wrap items-center gap-4 mt-3">
                    <div className="flex items-center bg-[#F0F2F2] border border-[#D5D9D9] rounded-lg shadow-sm px-2 py-1 hover:bg-[#E3E6E6]">
                        <label htmlFor={`qty-${itemId}`} className="text-xs">Qty:</label>
                        <select
                            id={`qty-${itemId}`}
                            value={item.quantity}
                            onChange={handleQuantityChange}
                            className="bg-transparent text-xs font-medium outline-none ml-1 cursor-pointer"
                        >
                            {[...Array(maxQty)].map((_, i) => (
                                <option key={i + 1} value={i + 1}>{i + 1}</option>
                            ))}
                        </select>
                    </div>
                    <span className="text-gray-300">|</span>
                    <button className="text-xs text-[#007185] hover:underline" onClick={handleDelete}>Delete</button>
                    <span className="text-gray-300">|</span>
                    <button className="text-xs text-[#007185] hover:underline" onClick={handleSaveForLater}>Save for later</button>
                </div>
            </div>

            <div className="flex flex-col items-end min-w-[100px]">
                <Price value={item.price} size="sm" />
            </div>
        </div>
    );
}
