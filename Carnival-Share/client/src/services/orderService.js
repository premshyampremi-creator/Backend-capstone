import api from './api';

export const createOrder = (payload) => api.post('/orders', payload);
export const getMyOrders = () => api.get('/orders/my');
export const getAdminStats = () => api.get('/orders/admin/stats');
export const getAllOrders = (params = {}) =>
  api.get('/orders', { params });
export const getOrderById = (id) => api.get(`/orders/${id}`);
export const cancelOrder = (id) => api.put(`/orders/${id}/cancel`);
export const updateOrderStatus = (id, orderStatus) =>
  api.put(`/orders/${id}/status`, { orderStatus });
