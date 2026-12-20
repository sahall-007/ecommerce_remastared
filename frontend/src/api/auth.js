import api from './axios';

export const register = (data) => api.post('/auth/register', data);
export const login = (data) => api.post('/auth/login', data);
export const guestLogin = () => api.post('/auth/guest');
export const refresh = () => api.post('/auth/refresh');
export const logout = () => api.post('/auth/logout');
export const GITHUB_AUTH_URL = `${api.defaults.baseURL}/auth/github`;
