import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://127.0.0.1:8000/api';

// Ensure a persistent anonymous session key for guest carts
const getOrCreateSessionKey = () => {
  let key = localStorage.getItem('sports_session_key');
  if (!key) {
    key = 'sess_' + Math.random().toString(36).substring(2, 15) + Date.now().toString(36);
    localStorage.setItem('sports_session_key', key);
  }
  return key;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request Interceptor
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('sports_access_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    config.headers['X-Session-Key'] = getOrCreateSessionKey();
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for Token Refresh
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem('sports_refresh_token');

      if (refreshToken) {
        try {
          const res = await axios.post(`${API_BASE_URL}/auth/refresh/`, { refresh: refreshToken });
          if (res.data.access) {
            localStorage.setItem('sports_access_token', res.data.access);
            originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
            return api(originalRequest);
          }
        } catch (refreshError) {
          localStorage.removeItem('sports_access_token');
          localStorage.removeItem('sports_refresh_token');
          localStorage.removeItem('sports_user');
          // Optional: window.location.href = '/login';
        }
      }
    }
    return Promise.reject(error);
  }
);

export default api;

// Authentication APIs
export const authApi = {
  login: (data) => api.post('/auth/login/', data),
  register: (data) => api.post('/auth/register/', data),
  getProfile: () => api.get('/auth/profile/'),
  updateProfile: (data) => api.put('/auth/profile/', data),
  changePassword: (data) => api.post('/auth/change-password/', data),
  getAddresses: () => api.get('/addresses/'),
  addAddress: (data) => api.post('/addresses/', data),
  updateAddress: (id, data) => api.put(`/addresses/${id}/`, data),
  deleteAddress: (id) => api.delete(`/addresses/${id}/`),
  setDefaultAddress: (id) => api.post(`/addresses/${id}/set_default/`),
};

// Products & Catalog APIs
export const productApi = {
  getProducts: (params) => api.get('/products/', { params }),
  getProductDetail: (idOrSlug) => api.get(`/products/${idOrSlug}/`),
  getFeaturedProducts: () => api.get('/products/featured/'),
  getTrendingProducts: () => api.get('/products/trending/'),
  getNewArrivals: () => api.get('/products/new_arrivals/'),
  getRelatedProducts: (idOrSlug) => api.get(`/products/${idOrSlug}/related/`),
  getSearchSuggestions: (q) => api.get('/products/suggestions/', { params: { q } }),
  getCategories: () => api.get('/categories/'),
  getBrands: () => api.get('/brands/'),
  getProductReviews: (productId) => api.get(`/products/${productId}/reviews/`),
  addProductReview: (productId, data) => api.post(`/products/${productId}/reviews/`, data),
  deleteProductReview: (productId, reviewId) => api.delete(`/products/${productId}/reviews/${reviewId}/`),
};

// Cart APIs
export const cartApi = {
  getCart: () => api.get('/cart/'),
  addToCart: (data) => api.post('/cart/items/', data),
  updateCartItem: (itemId, quantity) => api.patch(`/cart/items/${itemId}/`, { quantity }),
  removeCartItem: (itemId) => api.delete(`/cart/items/${itemId}/`),
  clearCart: () => api.delete('/cart/items/'),
};

// Wishlist APIs
export const wishlistApi = {
  getWishlist: () => api.get('/wishlist/'),
  toggleWishlist: (productId) => api.post('/wishlist/', { product_id: productId }),
  removeFromWishlist: (productId) => api.delete(`/wishlist/${productId}/`),
  moveToCart: (productId, data) => api.post(`/wishlist/${productId}/move-to-cart/`, data),
};

// Orders & Checkout APIs
export const orderApi = {
  createOrder: (orderData) => api.post('/orders/', orderData),
  getOrders: () => api.get('/orders/'),
  getOrderDetail: (idOrNumber) => api.get(`/orders/${idOrNumber}/`),
  processPayment: (paymentData) => api.post('/payments/process/', paymentData),
  validateCoupon: (code, amount) => api.post('/coupons/validate/', { code, amount }),
};

// Admin APIs
export const adminApi = {
  getDashboardStats: () => api.get('/admin/dashboard/stats/'),
  getProducts: (params) => api.get('/admin/products/', { params }),
  createProduct: (data) => api.post('/admin/products/', data),
  updateProduct: (id, data) => api.put(`/admin/products/${id}/`, data),
  deleteProduct: (id) => api.delete(`/admin/products/${id}/`),
  uploadProductImage: (productId, formData) => api.post(`/admin/products/${productId}/upload_image/`, formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }),
  deleteProductImage: (productId, imageId) => api.delete(`/admin/products/${productId}/delete_image/${imageId}/`),
  getCategories: () => api.get('/categories/'),
  createCategory: (data) => api.post('/categories/', data),
  updateCategory: (id, data) => api.put(`/categories/${id}/`, data),
  deleteCategory: (id) => api.delete(`/categories/${id}/`),
  getOrders: (params) => api.get('/admin/orders/', { params }),
  updateOrderStatus: (id, data) => api.patch(`/admin/orders/${id}/update_status/`, data),
  getCustomers: (params) => api.get('/admin/customers/', { params }),
  toggleCustomerStatus: (id) => api.post(`/admin/customers/${id}/toggle_status/`),
  getCoupons: () => api.get('/admin/coupons/'),
  createCoupon: (data) => api.post('/admin/coupons/', data),
  updateCoupon: (id, data) => api.put(`/admin/coupons/${id}/`, data),
  deleteCoupon: (id) => api.delete(`/admin/coupons/${id}/`),
  getReviews: (params) => api.get('/admin/reviews/', { params }),
  toggleReviewApproval: (id) => api.post(`/admin/reviews/${id}/toggle_approval/`),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}/`),
};
