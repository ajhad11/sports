import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { wishlistApi } from '../../services/api';

export const fetchWishlist = createAsyncThunk('wishlist/fetch', async (_, { rejectWithValue }) => {
  try {
    const res = await wishlistApi.getWishlist();
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || 'Failed to fetch wishlist');
  }
});

export const toggleWishlistThunk = createAsyncThunk('wishlist/toggle', async (productId, { rejectWithValue }) => {
  try {
    const res = await wishlistApi.toggleWishlist(productId);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || 'Failed to update wishlist');
  }
});

export const removeWishlistThunk = createAsyncThunk('wishlist/remove', async (productId, { rejectWithValue }) => {
  try {
    const res = await wishlistApi.removeFromWishlist(productId);
    return res.data;
  } catch (err) {
    return rejectWithValue(err.response?.data || 'Failed to remove from wishlist');
  }
});

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: [],
    loading: false,
    error: null,
  },
  reducers: {
    clearWishlist: (state) => {
      state.items = [];
    }
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchWishlist.fulfilled, (state, action) => {
        state.items = action.payload.items || [];
      })
      .addCase(toggleWishlistThunk.fulfilled, (state, action) => {
        state.items = action.payload.wishlist?.items || [];
      })
      .addCase(removeWishlistThunk.fulfilled, (state, action) => {
        state.items = action.payload.items || [];
      });
  }
});

export const { clearWishlist } = wishlistSlice.actions;
export default wishlistSlice.reducer;
