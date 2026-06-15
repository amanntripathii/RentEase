import api from './api';

export const authService = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  me: () => api.get('/auth/me'),
  adminLogin: (data) => api.post('/admin/login', data),
  adminRegister: (data) => api.post('/admin/register', data),
  updateProfile: (data) => api.put('/users/profile', data),
};
