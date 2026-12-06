import Wishlist from '../models/Wishlist.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { isValidObjectIdString } from '../utils/validators.js';

const getOrCreateWishlist = async (userId) => {
  let wishlist = await Wishlist.findOne({ userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ userId, productIds: [] });
  }
  return wishlist;
};

const formatPopulatedWishlist = async (wishlist) => {
  await wishlist.populate('productIds', 'name price images stock status');

  const validProducts = wishlist.productIds.filter((product) => product !== null);
  if (validProducts.length !== wishlist.productIds.length) {
    wishlist.productIds = validProducts.map((product) => product._id);
    await wishlist.save();
    await wishlist.populate('productIds', 'name price images stock status');
  }

  return wishlist;
};

/**
 * GET /api/wishlist
 * Fetch or auto-initialize the authenticated user's wishlist.
 */
export const getWishlist = async (req, res, next) => {
  try {
    const wishlist = await getOrCreateWishlist(req.user._id);
    await formatPopulatedWishlist(wishlist);

    return res.status(200).json({
      success: true,
      data: wishlist,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/wishlist/toggle
 * Add productId if absent or remove if present; returns updated populated wishlist and { added }.
 */
export const toggleWishlistItem = async (req, res, next) => {
  try {
    const { productId } = req.body || {};

    if (!isValidObjectIdString(productId)) {
      return next(new AppError('Valid productId is required', 400));
    }

    const trimmedProductId = productId.trim();
    const productExists = await Product.exists({ _id: trimmedProductId });
    if (!productExists) {
      return next(new AppError('Product not found', 404));
    }

    const wishlist = await getOrCreateWishlist(req.user._id);
    const existingIndex = wishlist.productIds.findIndex(
      (id) => id.toString() === trimmedProductId
    );

    let added = false;
    if (existingIndex >= 0) {
      wishlist.productIds.splice(existingIndex, 1);
    } else {
      wishlist.productIds.push(trimmedProductId);
      added = true;
    }

    await wishlist.save();
    await formatPopulatedWishlist(wishlist);

    return res.status(200).json({
      success: true,
      added,
      data: wishlist,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/wishlist/:productId
 * Remove a productId from the user's wishlist.
 */
export const removeWishlistItem = async (req, res, next) => {
  try {
    if (!isValidObjectIdString(req.params.productId)) {
      return next(new AppError('Invalid productId', 400));
    }

    const targetId = req.params.productId.trim();
    const wishlist = await getOrCreateWishlist(req.user._id);

    wishlist.productIds = wishlist.productIds.filter(
      (id) => id.toString() !== targetId
    );

    await wishlist.save();
    await formatPopulatedWishlist(wishlist);

    return res.status(200).json({
      success: true,
      message: 'Removed from wishlist',
      data: wishlist,
    });
  } catch (error) {
    return next(error);
  }
};
