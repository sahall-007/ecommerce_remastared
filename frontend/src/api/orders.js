import api from './axios';

export const placeOrder = (data) => api.post('/orders', data);
export const getOrders = (params) => api.get('/orders', { params });
export const getOrderById = (id) => api.get(`/orders/${id}`);
export const cancelOrder = (id, data) => api.post(`/orders/${id}/cancel`, data);
export const returnOrder = (id, data) => api.post(`/orders/${id}/return`, data);
