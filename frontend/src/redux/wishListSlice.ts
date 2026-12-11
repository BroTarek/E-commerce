import { createSlice } from '@reduxjs/toolkit';
import { addProductToWishList, deleteProductFromWishList, fetchWishListProducts } from './thunk';
import type { RootState } from './store';
import { LoadStatus, Product } from '@/types';

interface WishListState {
  products: Product[];
  status: LoadStatus;
  error: string;
}

const initialState: WishListState = {
  products: [],
  status: 'idle',
  error: '',
};

const wishListSlice = createSlice({
  name: 'wishList',
  initialState,
  reducers: {
    resetWishList: () => initialState,
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishListProducts.pending, (state) => {
        state.status = 'loading';
        state.error = '';
      })
      .addCase(fetchWishListProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        state.products = action.payload;
      })
      .addCase(fetchWishListProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to load wishlist';
      })
      .addCase(addProductToWishList.fulfilled, (state, action) => {
        state.products = action.payload;
      })
      // Optimistic removal; restored by refetch if the request fails
      .addCase(deleteProductFromWishList.pending, (state, action) => {
        state.products = state.products.filter((p) => p._id !== action.meta.arg);
      });
  },
});

export const selectWishListProducts = (state: RootState) => state.wishList.products;
export const selectWishListStatus = (state: RootState) => state.wishList.status;
export const selectWishListError = (state: RootState) => state.wishList.error;
export const selectIsInWishList = (state: RootState, productId: string) =>
  state.wishList.products.some((p) => p._id === productId);

export const { resetWishList } = wishListSlice.actions;
export default wishListSlice.reducer;
