import api from './axios';

export const getProfile = () => api.get('/user/profile');
export const updateProfile = (data) => api.put('/user/profile', data);
export const addAddress = (data) => api.post('/user/address', data);
export const updateAddress = (id, data) => api.put(`/user/address/${id}`, data);
export const deleteAddress = (id) => api.delete(`/user/address/${id}`);
export const changePassword = (data) => api.put('/user/change-password', data);
