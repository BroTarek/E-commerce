'use client';

import { toast } from 'react-toastify';
import { useAppDispatch, useAppSelector } from '@/redux/store';
import { selectCartCount, selectCartProducts, selectTotalCartPrice } from '@/redux/cartSlice';
import { clearCartOnServer } from '@/redux/thunk';

export default function CartLayout({ children }: { children: React.ReactNode }) {
  const dispatch = useAppDispatch();
  const totalCartPrice = useAppSelector(selectTotalCartPrice);
  const cartProducts = useAppSelector(selectCartProducts);
  const count = useAppSelector(selectCartCount);
  const hasItems = cartProducts.length > 0;
  const subtotal = (
    <>
      <span className="text-lg">Subtotal ({count} {count === 1 ? 'item' : 'items'}): </span>
      <span className="text-lg font-bold">${totalCartPrice.toFixed(2)}</span>
    </>
  );

  const handleClear = async () => {
    if (!window.confirm('Remove all items from your cart?')) return;
    try {
      await dispatch(clearCartOnServer()).unwrap();
      toast.info('Your cart is now empty');
    } catch (message) {
      toast.error(String(message));
    }
  };

  return (
    <div className="bg-[#EAEDED] min-h-screen py-8">
      <div className="max-w-[1500px] mx-auto px-4 flex flex-col lg:flex-row gap-6">
        {/* Left Column: Cart Items */}
        <div className="flex-1 bg-white p-6 shadow-sm rounded-sm">
          <div className="flex justify-between items-end border-b border-[#DDD] pb-2 mb-4">
            <div>
              <h1 className="text-3xl font-medium text-[#0f1111]">Shopping Cart</h1>
              {hasItems && (
                <button className="text-sm text-[#007185] hover:underline" onClick={handleClear}>
                  Remove all items
                </button>
              )}
            </div>
            {hasItems && <span className="text-sm text-[#565959] hidden md:block">Price</span>}
          </div>

          {children}

          {hasItems && <div className="mt-4 text-right">{subtotal}</div>}
        </div>

        {/* Right Column: Checkout Box */}
        {hasItems && (
          <aside className="lg:w-[300px] flex-shrink-0">
            <div className="bg-white p-5 shadow-sm rounded-sm flex flex-col gap-4 lg:sticky lg:top-32">
              <div className="flex items-start gap-1">
                <div className="bg-[#007600] rounded-full p-0.5 mt-1">
                  <svg className="h-3 w-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
                <p className="text-[#007600] text-xs">Your order qualifies for FREE Shipping.</p>
              </div>

              <div>{subtotal}</div>

              <button
                onClick={() => toast.info('Checkout is not available yet')}
                className="w-full bg-[#FFD814] hover:bg-[#F7CA00] py-2 rounded-full text-sm font-medium shadow-sm border border-[#FCD200]"
              >
                Proceed to checkout
              </button>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
