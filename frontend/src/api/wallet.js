import api from './axios';

export const getWallet = (params) => api.get('/wallet', { params });
