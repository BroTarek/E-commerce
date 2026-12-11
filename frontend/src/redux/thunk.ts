import { createAsyncThunk } from '@reduxjs/toolkit';
import api, { getErrorMessage } from '@/api/axios-config';
import { Cart, Product } from '@/types';

type CartResponse = { data: Cart };

/* ------------------------------- Wishlist -------------------------------- */

export const fetchWishListProducts = createAsyncThunk<Product[], void, { rejectValue: string }>(
  'wishList/fetchWishListProducts',
  async (_, thunkAPI) => {
    try {
      const response = await api.get('/wishlist');
      return response.data.data as Product[];
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Failed to load wishlist'));
    }
  }
);

export const addProductToWishList = createAsyncThunk<Product[], string, { rejectValue: string }>(
  'wishList/addProductToWishList',
  async (productId, thunkAPI) => {
    try {
      await api.post('/wishlist', { productId });
      // The add endpoint only returns ids; refetch to get full products
      const response = await api.get('/wishlist');
      return response.data.data as Product[];
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Failed to add to wishlist'));
    }
  }
);

export const deleteProductFromWishList = createAsyncThunk<string, string, { rejectValue: string }>(
  'wishList/deleteProductFromWishList',
  async (productId, thunkAPI) => {
    try {
      await api.delete(`/wishlist/${productId}`);
      return productId;
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Failed to remove from wishlist'));
    }
  }
);

/* --------------------------------- Cart ---------------------------------- */
// Every cart endpoint on the backend returns the whole (populated) cart in `data`.

export const fetchCartProducts = createAsyncThunk<Cart, void, { rejectValue: string }>(
  'cart/fetchCartProducts',
  async (_, thunkAPI) => {
    try {
      const response = await api.get<CartResponse>('/cart');
      return response.data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Failed to load cart'));
    }
  }
);

export const addToCart = createAsyncThunk<
  Cart,
  { productId: string; color?: string },
  { rejectValue: string }
>('cart/addToCart', async ({ productId, color = '' }, thunkAPI) => {
  try {
    const response = await api.post<CartResponse>('/cart', { productId, color });
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(getErrorMessage(error, 'Failed to add to cart'));
  }
});

export const updateCartItemQuantity = createAsyncThunk<
  Cart,
  { itemId: string; quantity: number },
  { rejectValue: string }
>('cart/updateCartItemQuantity', async ({ itemId, quantity }, thunkAPI) => {
  try {
    const response = await api.put<CartResponse>(`/cart/${itemId}`, { quantity });
    return response.data.data;
  } catch (error) {
    return thunkAPI.rejectWithValue(getErrorMessage(error, 'Failed to update quantity'));
  }
});

export const removeFromCart = createAsyncThunk<Cart, { itemId: string }, { rejectValue: string }>(
  'cart/removeFromCart',
  async ({ itemId }, thunkAPI) => {
    try {
      const response = await api.delete<CartResponse>(`/cart/${itemId}`);
      return response.data.data;
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Failed to remove item'));
    }
  }
);

export const clearCartOnServer = createAsyncThunk<void, void, { rejectValue: string }>(
  'cart/clearCartOnServer',
  async (_, thunkAPI) => {
    try {
      await api.delete('/cart');
    } catch (error) {
      return thunkAPI.rejectWithValue(getErrorMessage(error, 'Failed to clear cart'));
    }
  }
);
