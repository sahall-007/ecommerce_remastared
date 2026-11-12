import api from './axios';

export const getProducts = (params) => api.get('/products', { params });
export const searchProducts = (q) => api.get('/products/search', { params: { q } });
export const getProductById = (id) => api.get(`/products/${id}`);
export const getRecommended = (id) => api.get(`/products/${id}/recommended`);
