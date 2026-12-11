'use client';

import Link from 'next/link';
import { useEffect } from 'react';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { selectCartError, selectCartItemIds, selectCartStatus } from '@/redux/cartSlice';
import { fetchCartProducts } from '@/redux/thunk';
import CartItem from '@/components/CartItem';
import CartLayout from './CartLayout';

export default function CartPage() {
  const dispatch = useAppDispatch();
  const itemIds = useAppSelector(selectCartItemIds);
  const status = useAppSelector(selectCartStatus);
  const error = useAppSelector(selectCartError);

  // Refresh on visit (prices or stock may have changed)
  useEffect(() => {
    dispatch(fetchCartProducts());
  }, [dispatch]);

  let content: React.ReactNode;
  if (status === 'failed') {
    content = <p className="text-red-600">Error: {error}</p>;
  } else if (itemIds.length === 0) {
    content = status === 'succeeded' ? (
      <div className="py-6">
        <p className="text-lg mb-2">Your cart is empty.</p>
        <Link href="/products" className="text-sm text-[#007185] hover:text-[#C45500] hover:underline">Continue shopping</Link>
      </div>
    ) : (
      <p className="text-[#565959]">Loading your cart...</p>
    );
  } else {
    content = itemIds.map((id) => <CartItem key={id} itemId={id} />);
  }

  return <CartLayout>{content}</CartLayout>;
}
