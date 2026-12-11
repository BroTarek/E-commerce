import { configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector, TypedUseSelectorHook } from 'react-redux';

import wishListReducer from '@/redux/wishListSlice';
import cartReducer from '@/redux/cartSlice';

// Server data (products, categories) lives in React Query; Redux holds the
// user's cart and wishlist.
export const store = configureStore({
  reducer: {
    wishList: wishListReducer,
    cart: cartReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;

export const useAppDispatch: () => AppDispatch = useDispatch;
export const useAppSelector: TypedUseSelectorHook<RootState> = useSelector;
