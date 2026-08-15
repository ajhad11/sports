import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { cartApi, orderApi } from '../../services/api';

export const fetchCart = createAsyncThunk('cart/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await cartApi.getCart();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || 'Failed to fetch cart');
  }
});

export const addToCart = createAsyncThunk('cart/addItem', async (itemData, { rejectWithValue }) => {
  try {
    const res = await cartApi.addToCart(itemData);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to add item to cart');
  }
});

export const updateCartQuantity = createAsyncThunk('cart/updateQty', async ({ itemId, quantity }, { rejectWithValue }) => {
  try {
    const res = await cartApi.updateCartItem(itemId, quantity);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.error || 'Failed to update quantity');
  }
});

export const removeCartItem = createAsyncThunk('cart/removeItem', async (itemId, { rejectWithValue }) => {
  try {
    const res = await cartApi.removeCartItem(itemId);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || 'Failed to remove item');
  }
});

export const applyCouponThunk = createAsyncThunk('cart/applyCoupon', async ({ code, amount }, { rejectWithValue }) => {
  try {
    const res = await orderApi.validateCoupon(code, amount);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Invalid coupon code');
  }
});

const cartSlice = createSlice({
  name: 'cart',
  initialState: {
    items: [],
    totalItems: 0,
    subtotal: 0,
    appliedCoupon: null,
    loading: false,
    error: null,
    couponError: null,
  },
  reducers: {
    removeCoupon: (state) => {
      state.appliedCoupon = null;
      state.couponError = null;
    },
    clearCartLocal: (state) => {
      state.items = [];
      state.totalItems = 0;
      state.subtotal = 0;
      state.appliedCoupon = null;
    }
  },
  extraReducers: (builder) => {
    builder
      // Fetch Cart
      .addCase(fetchCart.fulfilled, (state, action) => {
        state.items = action.payload.items || [];
        state.totalItems = action.payload.total_items || 0;
        state.subtotal = parseFloat(action.payload.subtotal) || 0;
      })
      // Add to Cart
      .addCase(addToCart.pending, (state) => {
        state.loading = true;
      })
      .addCase(addToCart.fulfilled, (state, action) => {
        state.loading = false;
        state.items = action.payload.items || [];
        state.totalItems = action.payload.total_items || 0;
        state.subtotal = parseFloat(action.payload.subtotal) || 0;
      })
      .addCase(addToCart.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Update Qty
      .addCase(updateCartQuantity.fulfilled, (state, action) => {
        state.items = action.payload.items || [];
        state.totalItems = action.payload.total_items || 0;
        state.subtotal = parseFloat(action.payload.subtotal) || 0;
      })
      // Remove Item
      .addCase(removeCartItem.fulfilled, (state, action) => {
        state.items = action.payload.items || [];
        state.totalItems = action.payload.total_items || 0;
        state.subtotal = parseFloat(action.payload.subtotal) || 0;
      })
      // Apply Coupon
      .addCase(applyCouponThunk.fulfilled, (state, action) => {
        state.appliedCoupon = action.payload.coupon;
        state.couponError = null;
      })
      .addCase(applyCouponThunk.rejected, (state, action) => {
        state.couponError = action.payload;
      });
  }
});

export const { removeCoupon, clearCartLocal } = cartSlice.actions;
export default cartSlice.reducer;
