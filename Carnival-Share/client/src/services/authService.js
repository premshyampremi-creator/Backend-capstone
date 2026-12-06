import api from './api';

export const registerUser = (payload) => api.post('/auth/register', payload);
export const loginUser = (payload) => api.post('/auth/login', payload);
export const getMe = () => api.get('/auth/me');
export const logoutUser = () => api.post('/auth/logout');

export const getAddresses = () => api.get('/auth/addresses');
export const createAddress = (payload) => api.post('/auth/addresses', payload);
export const updateAddress = (id, payload) =>
  api.put(`/auth/addresses/${id}`, payload);
export const deleteAddress = (id) => api.delete(`/auth/addresses/${id}`);
