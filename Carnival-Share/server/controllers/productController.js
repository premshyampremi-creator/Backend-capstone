import Category from '../models/Category.js';
import Product from '../models/Product.js';
import Review from '../models/Review.js';
import AppError from '../utils/AppError.js';
import {
  escapeRegex,
  isNonEmptyString,
  isValidObjectIdString,
} from '../utils/validators.js';

const SORT_OPTIONS = {
  newest: { createdAt: -1 },
  price_asc: { price: 1 },
  price_desc: { price: -1 },
  name_asc: { name: 1 },
};

const VALID_STATUSES = ['active', 'inactive'];

const hasOwn = (obj, key) => Object.prototype.hasOwnProperty.call(obj, key);

/**
 * Validate and normalize product fields for create (partial=false) or update (partial=true).
 */
const validateProductPayload = async (body, { partial = false } = {}) => {
  const sanitized = {};

  if (!partial || hasOwn(body, 'name')) {
    if (!isNonEmptyString(body.name)) {
      throw new AppError('Product name is required', 400);
    }
    sanitized.name = body.name.trim();
  }

  if (!partial || hasOwn(body, 'description')) {
    if (!isNonEmptyString(body.description)) {
      throw new AppError('Product description is required', 400);
    }
    sanitized.description = body.description.trim();
  }

  if (!partial || hasOwn(body, 'price')) {
    const price = Number(body.price);
    if (body.price === '' || body.price === null || !Number.isFinite(price) || price < 0) {
      throw new AppError('Product price must be a non-negative number', 400);
    }
    sanitized.price = price;
  }

  if (!partial || hasOwn(body, 'categoryId')) {
    if (!isValidObjectIdString(body.categoryId)) {
      throw new AppError('Valid categoryId is required', 400);
    }
    const categoryExists = await Category.exists({ _id: body.categoryId.trim() });
    if (!categoryExists) {
      throw new AppError('Referenced category does not exist', 400);
    }
    sanitized.categoryId = body.categoryId.trim();
  }

  if (hasOwn(body, 'images')) {
    if (!Array.isArray(body.images) || body.images.some((img) => !isNonEmptyString(img))) {
      throw new AppError('images must be an array of non-empty URL strings', 400);
    }
    sanitized.images = body.images.map((img) => img.trim());
  }

  if (hasOwn(body, 'stock')) {
    const stock = Number(body.stock);
    if (body.stock === '' || body.stock === null || !Number.isFinite(stock) || stock < 0) {
      throw new AppError('Product stock must be a non-negative number', 400);
    }
    sanitized.stock = stock;
  } else if (!partial) {
    sanitized.stock = 0;
  }

  if (hasOwn(body, 'variants')) {
    if (!Array.isArray(body.variants)) {
      throw new AppError('variants must be an array', 400);
    }
    sanitized.variants = body.variants.map((variant) => {
      if (!variant || typeof variant !== 'object') {
        throw new AppError('Each variant must be an object', 400);
      }
      const variantStock = variant.stock === undefined ? 0 : Number(variant.stock);
      if (!Number.isFinite(variantStock) || variantStock < 0) {
        throw new AppError('Variant stock must be a non-negative number', 400);
      }
      return {
        ...(isNonEmptyString(variant.size) && { size: variant.size.trim() }),
        ...(isNonEmptyString(variant.color) && { color: variant.color.trim() }),
        stock: variantStock,
      };
    });
  }

  if (hasOwn(body, 'status')) {
    if (!VALID_STATUSES.includes(body.status)) {
      throw new AppError("status must be either 'active' or 'inactive'", 400);
    }
    sanitized.status = body.status;
  }

  return sanitized;
};

/**
 * GET /api/products
 * Public; supports search, category (ObjectId or slug), price range, inStock, status, sort, and pagination.
 */
export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      minPrice,
      maxPrice,
      inStock,
      status,
      sort = 'newest',
    } = req.query;

    const page = Math.max(1, parseInt(req.query.page, 10) || 1);
    const limit = Math.min(100, Math.max(1, parseInt(req.query.limit, 10) || 12));
    const skip = (page - 1) * limit;

    const filter = {};

    if (!status || status === 'active') {
      filter.status = 'active';
    } else if (status === 'inactive') {
      filter.status = 'inactive';
    } else if (status !== 'all') {
      return next(new AppError("Invalid status filter; expected 'active', 'inactive', or 'all'", 400));
    }

    if (isNonEmptyString(search)) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i');
      filter.$or = [{ name: regex }, { description: regex }];
    }

    if (isNonEmptyString(category)) {
      const trimmedCategory = category.trim();
      if (isValidObjectIdString(trimmedCategory)) {
        filter.categoryId = trimmedCategory;
      } else {
        const matchedCategory = await Category.findOne({
          slug: trimmedCategory.toLowerCase(),
        });
        if (!matchedCategory) {
          return res.status(200).json({
            success: true,
            data: [],
            pagination: {
              page,
              limit,
              total: 0,
              pages: 0,
            },
          });
        }
        filter.categoryId = matchedCategory._id;
      }
    }

    if (minPrice !== undefined && minPrice !== '') {
      const min = Number(minPrice);
      if (!Number.isFinite(min) || min < 0) {
        return next(new AppError('minPrice must be a non-negative number', 400));
      }
      filter.price = { ...filter.price, $gte: min };
    }

    if (maxPrice !== undefined && maxPrice !== '') {
      const max = Number(maxPrice);
      if (!Number.isFinite(max) || max < 0) {
        return next(new AppError('maxPrice must be a non-negative number', 400));
      }
      filter.price = { ...filter.price, $lte: max };
    }

    if (inStock === 'true') {
      filter.stock = { $gt: 0 };
    }

    const sortOrder = SORT_OPTIONS[sort] || SORT_OPTIONS.newest;

    const [products, total] = await Promise.all([
      Product.find(filter)
        .populate('categoryId', 'name slug')
        .sort(sortOrder)
        .skip(skip)
        .limit(limit),
      Product.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      data: products,
      pagination: {
        page,
        limit,
        total,
        pages: total === 0 ? 0 : Math.ceil(total / limit),
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/products/:id
 * Public; returns product details, populated category, reviews, and computed inStock status.
 */
export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'categoryId',
      'name slug'
    );
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    const reviews = await Review.find({ productId: product._id })
      .populate('userId', 'name')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      data: {
        ...product.toObject(),
        inStock: product.stock > 0,
        reviews,
      },
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/products
 * Admin only; creates a new product.
 */
export const createProduct = async (req, res, next) => {
  try {
    const payload = await validateProductPayload(req.body || {}, { partial: false });
    const product = await Product.create(payload);
    await product.populate('categoryId', 'name slug');

    return res.status(201).json({
      success: true,
      message: 'Product created successfully',
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/products/:id
 * Admin only; updates product fields, stock, variants, or status.
 */
export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    const updates = await validateProductPayload(req.body || {}, { partial: true });
    if (Object.keys(updates).length === 0) {
      return next(new AppError('No valid product fields provided for update', 400));
    }

    Object.assign(product, updates);
    await product.save();
    await product.populate('categoryId', 'name slug');

    return res.status(200).json({
      success: true,
      message: 'Product updated successfully',
      data: product,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/products/:id
 * Admin only; deletes a product.
 */
export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return next(new AppError('Product not found', 404));
    }

    await product.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Product deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/products/:id/reviews
 * Authenticated customer/user; creates a rating (1-5) and comment for a product once per user.
 */
export const createProductReview = async (req, res, next) => {
  try {
    if (!isValidObjectIdString(req.params.id)) {
      return next(new AppError('Invalid product ID', 400));
    }

    const { rating, comment } = req.body || {};
    const parsedRating = Number(rating);
    if (
      rating === undefined ||
      rating === null ||
      rating === '' ||
      !Number.isFinite(parsedRating) ||
      parsedRating < 1 ||
      parsedRating > 5
    ) {
      return next(new AppError('rating must be a number between 1 and 5', 400));
    }

    if (!isNonEmptyString(comment)) {
      return next(new AppError('Review comment is required', 400));
    }

    const productId = req.params.id.trim();
    const productExists = await Product.exists({ _id: productId });
    if (!productExists) {
      return next(new AppError('Product not found', 404));
    }

    const existingReview = await Review.findOne({
      userId: req.user._id,
      productId,
    });
    if (existingReview) {
      return next(new AppError('You have already reviewed this product', 409));
    }

    const review = await Review.create({
      userId: req.user._id,
      productId,
      rating: parsedRating,
      comment: comment.trim(),
    });
    await review.populate('userId', 'name');

    return res.status(201).json({
      success: true,
      message: 'Review submitted successfully',
      data: review,
    });
  } catch (error) {
    return next(error);
  }
};
