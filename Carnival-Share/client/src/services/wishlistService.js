import api from './api';

export const getWishlist = () => api.get('/wishlist');
export const toggleWishlistItem = (productId) =>
  api.post('/wishlist/toggle', { productId });
export const removeWishlistItem = (productId) =>
  api.delete(`/wishlist/${productId}`);
