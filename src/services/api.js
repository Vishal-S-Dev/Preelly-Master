import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { API_URL } from '../utils/constants';

const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests
api.interceptors.request.use(async (config) => {
  const token = await AsyncStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Auth service
export const authService = {
  login: (credentials) => api.post('/auth/login', credentials),
  register: (userData) => api.post('/auth/register', userData),
};

// Category service
export const categoryService = {
  getCategories: () => api.get('/categories'),
  getCategoryById: (id) => api.get(`/categories/${id}`),
};

// Product service
export const productService = {
  getProducts: (params) => api.get('/products', { params }),
  getProductsReelsFeed: (params) => api.get('/products/reels-feed', { params }),
  getProductById: (id) => api.get(`/products/${id}`),
  getRelatedProducts: (productId, params) =>
    api.get(`/products/${productId}/related`, { params }),
  getPriceRange: (categoryId) => {
    const params = categoryId ? { categoryId } : {};
    return api.get('/products/price-range', { params });
  },
  createProduct: (productData) => {
    const formData = new FormData();
    Object.keys(productData).forEach((key) => {
      if (key === 'images' || key === 'video') {
        if (Array.isArray(productData[key])) {
          productData[key].forEach((file) => {
            formData.append(key, {
              uri: file.uri || file,
              type: file.type || 'image/jpeg',
              name: file.fileName || file.name || `image-${Date.now()}.jpg`,
            });
          });
        } else if (productData[key]) {
          formData.append(key, {
            uri: productData[key].uri || productData[key],
            type: productData[key].type || (key === 'video' ? 'video/mp4' : 'image/jpeg'),
            name: productData[key].fileName || productData[key].name || `${key}-${Date.now()}.${key === 'video' ? 'mp4' : 'jpg'}`,
          });
        }
      } else if (productData[key] !== undefined && productData[key] !== null) {
        formData.append(key, String(productData[key]));
      }
    });
    return api.post('/products', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  updateProduct: (id, productData) => {
    const formData = new FormData();
    Object.keys(productData).forEach((key) => {
      if (key === 'images' || key === 'video') {
        if (Array.isArray(productData[key])) {
          productData[key].forEach((file) => {
            if (file.uri || typeof file === 'string') {
              formData.append(key, {
                uri: file.uri || file,
                type: file.type || 'image/jpeg',
                name: file.fileName || file.name || `image-${Date.now()}.jpg`,
              });
            }
          });
        } else if (productData[key]) {
          if (productData[key].uri || typeof productData[key] === 'string') {
            formData.append(key, {
              uri: productData[key].uri || productData[key],
              type: productData[key].type || (key === 'video' ? 'video/mp4' : 'image/jpeg'),
              name: productData[key].fileName || productData[key].name || `${key}-${Date.now()}.${key === 'video' ? 'mp4' : 'jpg'}`,
            });
          }
        }
      } else if (productData[key] !== undefined && productData[key] !== null) {
        formData.append(key, String(productData[key]));
      }
    });
    return api.put(`/products/${id}`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  deleteProduct: (id) => api.delete(`/products/${id}`),
};

// User service
export const userService = {
  getDashboard: () => api.get('/user/dashboard'),
  getSavedProducts: () => api.get('/user/saved'),
  followUser: (userId) => api.post(`/user/${userId}/follow`),
  getUserProfile: (userId) => api.get(`/user/${userId}/profile`),
};

// Interaction service
export const interactionService = {
  likeProduct: (productId) => api.post(`/products/${productId}/like`),
  saveProduct: (productId) => api.post(`/products/${productId}/save`),
  incrementView: (productId) => api.post(`/products/${productId}/view`),
  checkLiked: (productId) => api.get(`/products/${productId}/liked`),
  checkSaved: (productId) => api.get(`/products/${productId}/saved`),
  reportProduct: (productId, data) => api.post(`/products/${productId}/report`, data),
  getComments: (productId) => api.get(`/products/${productId}/comments`),
  addComment: (productId, text) => api.post(`/products/${productId}/comments`, { text }),
  deleteComment: (commentId) => api.delete(`/comments/${commentId}`),
  likeComment: (commentId) => api.post(`/comments/${commentId}/like`),
  replyToComment: (commentId, text) => api.post(`/comments/${commentId}/reply`, { text }),
  getCommentCount: (productId) => api.get(`/products/${productId}/comments/count`),
};

// Admin service
export const adminService = {
  getPendingProducts: (params) => api.get('/admin/products/pending', { params }),
  getAllProducts: (params) => api.get('/admin/products', { params }),
  approveProduct: (productId) => api.put(`/admin/products/${productId}/approve`),
  rejectProduct: (productId, reason) => api.put(`/admin/products/${productId}/reject`, { reason }),
  getStats: () => api.get('/admin/stats'),
};

export default api;

