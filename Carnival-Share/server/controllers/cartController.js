import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { isNonEmptyString, isValidObjectIdString } from '../utils/validators.js';

const normalizeVariant = (variant) => {
  if (!variant || typeof variant !== 'object' || Array.isArray(variant)) {
    return undefined;
  }
  const normalized = {};
  if (isNonEmptyString(variant.size)) normalized.size = variant.size.trim();
  if (isNonEmptyString(variant.color)) normalized.color = variant.color.trim();
  return Object.keys(normalized).length > 0 ? normalized : undefined;
};

const variantsMatch = (a, b) =>
  (a?.size || '') === (b?.size || '') && (a?.color || '') === (b?.color || '');

const getOrCreateCart = async (userId) => {
  let cart = await Cart.findOne({ userId });
  if (!cart) {
    cart = await Cart.create({ userId, items: [] });
  }
  return cart;
};

const formatCartResponse = async (cart) => {
  await cart.populate('items.productId', 'name price images stock status');

  const validItems = cart.items.filter((item) => item.productId !== null);
  if (validItems.length !== cart.items.length) {
    cart.items = validItems;
    await cart.save();
  }

  let subtotal = 0;
  let totalItems = 0;

  for (const item of cart.items) {
    subtotal += item.productId.price * item.quantity;
    totalItems += item.quantity;
  }

  return {
    items: cart.items,
    subtotal: Math.round(subtotal * 100) / 100,
    totalItems,
  };
};

/**
 * GET /api/cart
 * Fetch or initialize the authenticated user's cart with populated products and totals.
 */
export const getCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    const data = await formatCartResponse(cart);

    return res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/cart/items
 * Add a product (with optional variant) to the user's cart, enforcing live stock limits.
 */
export const addToCart = async (req, res, next) => {
  try {
    const { productId, variant, quantity = 1 } = req.body || {};

    if (!isValidObjectIdString(productId)) {
      return next(new AppError('Valid productId is required', 400));
    }

    if (
      variant !== undefined &&
      (typeof variant !== 'object' || variant === null || Array.isArray(variant))
    ) {
      return next(new AppError('variant must be an object', 400));
    }

    const parsedQty = Number(quantity);
    if (!Number.isInteger(parsedQty) || parsedQty < 1) {
      return next(new AppError('quantity must be a positive integer', 400));
    }

    const product = await Product.findById(productId.trim());
    if (!product) {
      return next(new AppError('Product not found', 404));
    }
    if (product.status !== 'active') {
      return next(new AppError('Product is not currently available', 400));
    }

    const normalizedVariant = normalizeVariant(variant);
    const cart = await getOrCreateCart(req.user._id);

    const existingItem = cart.items.find(
      (item) =>
        item.productId.toString() === product._id.toString() &&
        variantsMatch(item.variant, normalizedVariant)
    );

    const targetQuantity = existingItem ? existingItem.quantity + parsedQty : parsedQty;
    if (targetQuantity > product.stock) {
      return next(
        new AppError(
          `Insufficient stock for ${product.name}. Available: ${product.stock}`,
          400
        )
      );
    }

    if (existingItem) {
      existingItem.quantity = targetQuantity;
    } else {
      cart.items.push({
        productId: product._id,
        ...(normalizedVariant && { variant: normalizedVariant }),
        quantity: parsedQty,
      });
    }

    await cart.save();
    const data = await formatCartResponse(cart);

    return res.status(200).json({
      success: true,
      message: 'Cart updated successfully',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/cart/items/:itemId
 * Update item quantity (or remove if quantity <= 0), validating against product.stock.
 */
export const updateCartItem = async (req, res, next) => {
  try {
    if (!isValidObjectIdString(req.params.itemId)) {
      return next(new AppError('Invalid cart item ID', 400));
    }

    const { quantity } = req.body || {};
    const parsedQty = Number(quantity);
    if (quantity === undefined || quantity === null || !Number.isInteger(parsedQty)) {
      return next(new AppError('quantity must be an integer', 400));
    }

    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.id(req.params.itemId);
    if (!item) {
      return next(new AppError('Cart item not found', 404));
    }

    if (parsedQty <= 0) {
      cart.items.pull({ _id: item._id });
    } else {
      const product = await Product.findById(item.productId);
      if (!product || product.status !== 'active') {
        return next(new AppError('Product is no longer available', 400));
      }
      if (parsedQty > product.stock) {
        return next(
          new AppError(
            `Insufficient stock for ${product.name}. Available: ${product.stock}`,
            400
          )
        );
      }
      item.quantity = parsedQty;
    }

    await cart.save();
    const data = await formatCartResponse(cart);

    return res.status(200).json({
      success: true,
      message: 'Cart updated successfully',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/cart/items/:itemId
 * Remove a specific line item from the user's cart.
 */
export const removeCartItem = async (req, res, next) => {
  try {
    if (!isValidObjectIdString(req.params.itemId)) {
      return next(new AppError('Invalid cart item ID', 400));
    }

    const cart = await getOrCreateCart(req.user._id);
    const item = cart.items.id(req.params.itemId);
    if (!item) {
      return next(new AppError('Cart item not found', 404));
    }

    cart.items.pull({ _id: item._id });
    await cart.save();
    const data = await formatCartResponse(cart);

    return res.status(200).json({
      success: true,
      message: 'Item removed from cart',
      data,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/cart
 * Clear all items from the user's cart.
 */
export const clearCart = async (req, res, next) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();

    return res.status(200).json({
      success: true,
      message: 'Cart cleared successfully',
      data: {
        items: [],
        subtotal: 0,
        totalItems: 0,
      },
    });
  } catch (error) {
    return next(error);
  }
};
