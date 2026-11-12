import api from './axios';

export const getWishlist = () => api.get('/wishlist');
export const toggleWishlist = (productId) => api.post('/wishlist/toggle', { productId });
export const removeFromWishlist = (productId) => api.delete('/wishlist/item', { data: { productId } });
export const clearWishlist = () => api.delete('/wishlist/clear');
export const moveToCart = (productId) => api.post('/wishlist/move-to-cart', { productId });
export const moveAllToCart = () => api.post('/wishlist/move-all-to-cart');
