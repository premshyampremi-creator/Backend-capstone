import api from './api';

export const getCart = () => api.get('/cart');
export const addToCart = (payload) => api.post('/cart/items', payload);
export const updateCartItem = (itemId, quantity) =>
  api.put(`/cart/items/${itemId}`, { quantity });
export const removeCartItem = (itemId) => api.delete(`/cart/items/${itemId}`);
export const clearCart = () => api.delete('/cart');
