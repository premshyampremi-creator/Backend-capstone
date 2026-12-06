import { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  addToCart,
  clearCart,
  getCart,
  removeCartItem,
  updateCartItem,
} from '../services/cartService';
import {
  getWishlist,
  removeWishlistItem,
  toggleWishlistItem,
} from '../services/wishlistService';
import { useAuth } from '../hooks/useAuth';

export const CartContext = createContext(null);

const EMPTY_CART = { items: [], subtotal: 0, totalItems: 0 };

export const CartProvider = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [cart, setCart] = useState(EMPTY_CART);
  const [wishlist, setWishlist] = useState([]);
  const [cartLoading, setCartLoading] = useState(false);

  const refreshCart = useCallback(async () => {
    if (!isAuthenticated) {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    }
    setCartLoading(true);
    try {
      const res = await getCart();
      const next = res.data || EMPTY_CART;
      setCart(next);
      return next;
    } catch {
      setCart(EMPTY_CART);
      return EMPTY_CART;
    } finally {
      setCartLoading(false);
    }
  }, [isAuthenticated]);

  const refreshWishlist = useCallback(async () => {
    if (!isAuthenticated) {
      setWishlist([]);
      return [];
    }
    try {
      const res = await getWishlist();
      const products = res.data?.productIds || [];
      setWishlist(products);
      return products;
    } catch {
      setWishlist([]);
      return [];
    }
  }, [isAuthenticated]);

  useEffect(() => {
    if (isAuthenticated) {
      refreshCart();
      refreshWishlist();
    } else {
      setCart(EMPTY_CART);
      setWishlist([]);
    }
  }, [isAuthenticated, refreshCart, refreshWishlist]);

  const addItemToCart = useCallback(async ({ productId, variant, quantity = 1 }) => {
    const res = await addToCart({ productId, variant, quantity });
    setCart(res.data || EMPTY_CART);
    return res.data;
  }, []);

  const updateQuantity = useCallback(async (itemId, quantity) => {
    const res = await updateCartItem(itemId, quantity);
    setCart(res.data || EMPTY_CART);
    return res.data;
  }, []);

  const removeItem = useCallback(async (itemId) => {
    const res = await removeCartItem(itemId);
    setCart(res.data || EMPTY_CART);
    return res.data;
  }, []);

  const emptyCart = useCallback(async () => {
    const res = await clearCart();
    setCart(res.data || EMPTY_CART);
    return res.data;
  }, []);

  const toggleWishlist = useCallback(async (productId) => {
    const res = await toggleWishlistItem(productId);
    setWishlist(res.data?.productIds || []);
    return res;
  }, []);

  const removeWishlist = useCallback(async (productId) => {
    const res = await removeWishlistItem(productId);
    setWishlist(res.data?.productIds || []);
    return res;
  }, []);

  const isWishlisted = useCallback(
    (productId) => wishlist.some((prod) => (prod._id || prod) === productId),
    [wishlist]
  );

  const value = useMemo(
    () => ({
      cart,
      wishlist,
      cartLoading,
      totalItems: cart.totalItems || 0,
      wishlistCount: wishlist.length,
      refreshCart,
      refreshWishlist,
      addItemToCart,
      updateQuantity,
      removeItem,
      emptyCart,
      toggleWishlist,
      removeWishlist,
      isWishlisted,
    }),
    [
      cart,
      wishlist,
      cartLoading,
      refreshCart,
      refreshWishlist,
      addItemToCart,
      updateQuantity,
      removeItem,
      emptyCart,
      toggleWishlist,
      removeWishlist,
      isWishlisted,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
};
