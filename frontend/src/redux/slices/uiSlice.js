import { createSlice } from '@reduxjs/toolkit';

const uiSlice = createSlice({
  name: 'ui',
  initialState: {
    toasts: [], // [{ id, type, message, duration }]
    quickViewProduct: null,
    cartDrawerOpen: false,
    mobileMenuOpen: false,
    searchModalOpen: false,
  },
  reducers: {
    addToast: (state, action) => {
      const id = Date.now() + Math.random().toString();
      state.toasts.push({
        id,
        type: action.payload.type || 'info', // 'success', 'error', 'info', 'warning'
        message: action.payload.message || '',
      });
    },
    removeToast: (state, action) => {
      state.toasts = state.toasts.filter((t) => t.id !== action.payload);
    },
    setQuickViewProduct: (state, action) => {
      state.quickViewProduct = action.payload;
    },
    setCartDrawerOpen: (state, action) => {
      state.cartDrawerOpen = action.payload;
    },
    setMobileMenuOpen: (state, action) => {
      state.mobileMenuOpen = action.payload;
    },
    setSearchModalOpen: (state, action) => {
      state.searchModalOpen = action.payload;
    },
  },
});

export const {
  addToast,
  removeToast,
  setQuickViewProduct,
  setCartDrawerOpen,
  setMobileMenuOpen,
  setSearchModalOpen,
} = uiSlice.actions;

export default uiSlice.reducer;
