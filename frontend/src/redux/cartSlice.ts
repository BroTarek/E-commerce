import { createSelector, createSlice } from '@reduxjs/toolkit';
import {
  addToCart,
  clearCartOnServer,
  fetchCartProducts,
  removeFromCart,
  updateCartItemQuantity,
} from './thunk';
import type { RootState } from './store';
import { Cart, CartItem, LoadStatus } from '@/types';

interface CartState {
  itemsById: Record<string, CartItem>;
  itemIds: string[];
  status: LoadStatus;
  error: string;
  totalCartPrice: number;
  /** Per-item status for quantity updates and removals */
  updateStatus: Record<string, LoadStatus>;
}

const initialState: CartState = {
  itemsById: {},
  itemIds: [],
  status: 'idle',
  error: '',
  totalCartPrice: 0,
  updateStatus: {},
};

/** Replace local cart state with the cart the server sent back. */
const applyCart = (state: CartState, cart: Cart) => {
  // Items whose product was deleted come back with product: null; hide them
  const items = cart.cartItems.filter((item) => item.product);
  state.itemsById = Object.fromEntries(items.map((item) => [item._id, item]));
  state.itemIds = items.map((item) => item._id);
  state.totalCartPrice = cart.totalCartPrice ?? 0;
};

const emptyCart = (state: CartState) => {
  state.itemsById = {};
  state.itemIds = [];
  state.totalCartPrice = 0;
  state.updateStatus = {};
};

export const cartSlice = createSlice({
  name: 'cart',
  initialState,
  reducers: {
    /** Local reset, e.g. on sign-out. Use clearCartOnServer to empty the real cart. */
    resetCart: (state) => {
      emptyCart(state);
      state.status = 'idle';
      state.error = '';
    },
  },
  extraReducers: (builder) => {
    builder
      // Fetch
      .addCase(fetchCartProducts.pending, (state) => {
        state.status = 'loading';
        state.error = '';
      })
      .addCase(fetchCartProducts.fulfilled, (state, action) => {
        state.status = 'succeeded';
        applyCart(state, action.payload);
      })
      .addCase(fetchCartProducts.rejected, (state, action) => {
        state.status = 'failed';
        state.error = action.payload ?? 'Failed to load cart';
      })

      // Add (does not touch `status`, so the cart page doesn't flash a loader)
      .addCase(addToCart.fulfilled, (state, action) => {
        applyCart(state, action.payload);
      })

      // Update quantity
      .addCase(updateCartItemQuantity.pending, (state, action) => {
        state.updateStatus[action.meta.arg.itemId] = 'loading';
      })
      .addCase(updateCartItemQuantity.fulfilled, (state, action) => {
        applyCart(state, action.payload);
        state.updateStatus[action.meta.arg.itemId] = 'succeeded';
      })
      .addCase(updateCartItemQuantity.rejected, (state, action) => {
        state.updateStatus[action.meta.arg.itemId] = 'failed';
        state.error = action.payload ?? 'Failed to update quantity';
      })

      // Remove
      .addCase(removeFromCart.pending, (state, action) => {
        state.updateStatus[action.meta.arg.itemId] = 'loading';
      })
      .addCase(removeFromCart.fulfilled, (state, action) => {
        applyCart(state, action.payload);
        delete state.updateStatus[action.meta.arg.itemId];
      })
      .addCase(removeFromCart.rejected, (state, action) => {
        state.updateStatus[action.meta.arg.itemId] = 'failed';
        state.error = action.payload ?? 'Failed to remove item';
      })

      // Clear
      .addCase(clearCartOnServer.fulfilled, (state) => {
        emptyCart(state);
      });
  },
});

// Selectors
export const selectCartStatus = (state: RootState) => state.cart.status;
export const selectCartError = (state: RootState) => state.cart.error;
export const selectTotalCartPrice = (state: RootState) => state.cart.totalCartPrice;
export const selectUpdateStatus = (state: RootState) => state.cart.updateStatus;
export const selectCartItemIds = (state: RootState) => state.cart.itemIds;

export const selectCartProducts = createSelector(
  [selectCartItemIds, (state: RootState) => state.cart.itemsById],
  (itemIds, itemsById) => itemIds.map((id) => itemsById[id]).filter(Boolean)
);

/** Total number of units in the cart (for the header badge). */
export const selectCartCount = createSelector([selectCartProducts], (items) =>
  items.reduce((sum, item) => sum + item.quantity, 0)
);

export const selectCartItemById = (state: RootState, itemId: string) =>
  state.cart.itemsById[itemId] as CartItem | undefined;

export const { resetCart } = cartSlice.actions;
export default cartSlice.reducer;
