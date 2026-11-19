import api from './axios';

// Upload single image via Multer
export const uploadAdminImage = async (file) => {
  const formData = new FormData();
  formData.append('image', file, file.name || 'product-photo.jpg');
  try {
    return await api.post('/admin/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  } catch (err) {
    if (err.response?.status === 404) {
      return await api.post('/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    }
    throw err;
  }
};

// Users
export const getUsers = (params) => api.get('/admin/users', { params });
export const toggleBlockUser = (id) => api.patch(`/admin/users/${id}/block`);

// Products
export const getAdminProducts = (params) => api.get('/admin/products', { params });
export const createAdminProduct = (data) => {
  const isFormData = data instanceof FormData;
  return api.post('/admin/products', data, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
  });
};
export const updateAdminProduct = (id, data) => {
  const isFormData = data instanceof FormData;
  return api.put(`/admin/products/${id}`, data, {
    headers: isFormData ? { 'Content-Type': 'multipart/form-data' } : {},
  });
};
export const deleteAdminProduct = (id) => api.delete(`/admin/products/${id}`);

// Categories
export const getAdminCategories = (params) => api.get('/admin/categories', { params });
export const createAdminCategory = (data) => api.post('/admin/categories', data);
export const updateAdminCategory = (id, data) => api.put(`/admin/categories/${id}`, data);
export const deleteAdminCategory = (id) => api.delete(`/admin/categories/${id}`);

// Brands
export const getAdminBrands = (params) => api.get('/admin/brands', { params });
export const createAdminBrand = (data) => api.post('/admin/brands', data);
export const updateAdminBrand = (id, data) => api.put(`/admin/brands/${id}`, data);
export const deleteAdminBrand = (id) => api.delete(`/admin/brands/${id}`);

// Orders
export const getAdminOrders = (params) => api.get('/admin/orders', { params });
export const updateAdminOrderStatus = (id, status) =>
  api.put(`/admin/orders/${id}/status`, { status });
export const processAdminReturn = (id, { approved, rejectionReason }) =>
  api.put(`/admin/orders/${id}/return`, { approved, rejectionReason });
