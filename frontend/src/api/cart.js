import api from './axios';

export const getCart = () => api.get('/cart');
export const addToCart = (data) => api.post('/cart/add', data);
export const updateCartItem = (data) => api.put('/cart/update', data);
export const removeCartItem = (data) => api.delete('/cart/item', { data });
export const clearCart = () => api.delete('/cart/clear');
