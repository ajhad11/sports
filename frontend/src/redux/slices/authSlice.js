import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import { authApi } from '../../services/api';

const storedUser = localStorage.getItem('sports_user');
const initialUser = storedUser ? JSON.parse(storedUser) : null;
const initialToken = localStorage.getItem('sports_access_token');

export const loginUser = createAsyncThunk(
  'auth/login',
  async (credentials, { rejectWithValue }) => {
    try {
      const res = await authApi.login(credentials);
      localStorage.setItem('sports_access_token', res.data.tokens.access);
      localStorage.setItem('sports_refresh_token', res.data.tokens.refresh);
      localStorage.setItem('sports_user', JSON.stringify(res.data.user));
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data?.detail || err.response?.data?.non_field_errors?.[0] || 'Login failed. Check your credentials.');
    }
  }
);

export const registerUser = createAsyncThunk(
  'auth/register',
  async (userData, { rejectWithValue }) => {
    try {
      const res = await authApi.register(userData);
      localStorage.setItem('sports_access_token', res.data.tokens.access);
      localStorage.setItem('sports_refresh_token', res.data.tokens.refresh);
      localStorage.setItem('sports_user', JSON.stringify(res.data.user));
      return res.data;
    } catch (err) {
      const errorMsg = err.response?.data?.email?.[0] || err.response?.data?.confirm_password?.[0] || 'Registration failed. Please try again.';
      return rejectWithValue(errorMsg);
    }
  }
);

export const fetchUserProfile = createAsyncThunk(
  'auth/fetchProfile',
  async (_, { rejectWithValue }) => {
    try {
      const res = await authApi.getProfile();
      localStorage.setItem('sports_user', JSON.stringify(res.data));
      return res.data;
    } catch (err) {
      return rejectWithValue(err.response?.data || 'Failed to fetch profile');
    }
  }
);

const authSlice = createSlice({
  name: 'auth',
  initialState: {
    user: initialUser,
    token: initialToken,
    isAuthenticated: !!initialToken,
    isAdmin: initialUser?.is_admin || false,
    loading: false,
    error: null,
  },
  reducers: {
    logout: (state) => {
      state.user = null;
      state.token = null;
      state.isAuthenticated = false;
      state.isAdmin = false;
      state.error = null;
      localStorage.removeItem('sports_access_token');
      localStorage.removeItem('sports_refresh_token');
      localStorage.removeItem('sports_user');
    },
    clearAuthError: (state) => {
      state.error = null;
    },
    setUser: (state, action) => {
      state.user = action.payload;
      state.isAdmin = action.payload?.is_admin || false;
      localStorage.setItem('sports_user', JSON.stringify(action.payload));
    }
  },
  extraReducers: (builder) => {
    builder
      // Login
      .addCase(loginUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(loginUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.tokens.access;
        state.isAdmin = action.payload.user.is_admin;
      })
      .addCase(loginUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Register
      .addCase(registerUser.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(registerUser.fulfilled, (state, action) => {
        state.loading = false;
        state.isAuthenticated = true;
        state.user = action.payload.user;
        state.token = action.payload.tokens.access;
        state.isAdmin = action.payload.user.is_admin;
      })
      .addCase(registerUser.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      // Fetch Profile
      .addCase(fetchUserProfile.fulfilled, (state, action) => {
        state.user = action.payload;
        state.isAdmin = action.payload.is_admin;
      });
  }
});

export const { logout, clearAuthError, setUser } = authSlice.actions;
export default authSlice.reducer;
