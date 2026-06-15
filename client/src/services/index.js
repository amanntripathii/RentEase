import api from './api';

export const cartService = {
  getCart: () => api.get('/cart'),
  addItem: (data) => api.post('/cart', data),
  updateItem: (id, data) => api.put(`/cart/${id}`, data),
  removeItem: (id) => api.delete(`/cart/${id}`),
};

export const orderService = {
  checkout: (data) => api.post('/orders', data),
  getOrders: (params) => api.get('/orders', { params }),
  getOrder: (id) => api.get(`/orders/${id}`),
};

export const rentalService = {
  getRentals: (params) => api.get('/rentals', { params }),
  getRental: (id) => api.get(`/rentals/${id}`),
  requestReturn: (id) => api.post(`/rentals/${id}/return-request`),
  extendRental: (id, data) => api.post(`/rentals/${id}/extend`, data),
};

export const maintenanceService = {
  getTickets: (params) => api.get('/maintenance', { params }),
  createTicket: (data) => api.post('/maintenance', data),
};

export const analyticsService = {
  getDashboard: () => api.get('/analytics/dashboard'),
};

export const adminService = {
  login: (data) => api.post('/admin/login', data),
  registerAdmin: (data) => api.post('/admin/register', data),
  getUsers: (params) => api.get('/admin/users', { params }),
  updateUser: (id, data) => api.put(`/admin/users/${id}`, data),
  getRentals: (params) => api.get('/admin/rentals', { params }),
  updateRental: (id, data) => api.put(`/admin/rentals/${id}`, data),
  getOrders: (params) => api.get('/admin/orders', { params }),
  getMaintenanceTickets: (params) => api.get('/admin/maintenance', { params }),
  updateMaintenanceTicket: (id, data) => api.put(`/admin/maintenance/${id}`, data),
  getProducts: (params) => api.get('/admin/products', { params }),
  createProduct: (formData) => api.post('/products', formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  updateProduct: (id, formData) => api.put(`/products/${id}`, formData, { headers: { 'Content-Type': 'multipart/form-data' } }),
  deleteProduct: (id) => api.delete(`/products/${id}`),
};
