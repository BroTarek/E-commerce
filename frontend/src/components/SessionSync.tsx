'use client';

import { useEffect } from 'react';
import { useAppDispatch } from '@/redux/store';
import { fetchCartProducts, fetchWishListProducts } from '@/redux/thunk';
import { resetCart } from '@/redux/cartSlice';
import { resetWishList } from '@/redux/wishListSlice';
import { useAuth } from '@/hooks/useAuth';

/** Loads the signed-in user's cart and wishlist, and clears them on sign-out. */
export default function SessionSync() {
  const dispatch = useAppDispatch();
  const { isLoggedIn, ready } = useAuth();

  useEffect(() => {
    if (!ready) return;
    if (isLoggedIn) {
      dispatch(fetchCartProducts());
      dispatch(fetchWishListProducts());
    } else {
      dispatch(resetCart());
      dispatch(resetWishList());
    }
  }, [dispatch, isLoggedIn, ready]);

  return null;
}
