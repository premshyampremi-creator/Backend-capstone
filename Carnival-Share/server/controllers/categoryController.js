import Category from '../models/Category.js';
import Product from '../models/Product.js';
import AppError from '../utils/AppError.js';
import { isNonEmptyString, slugify } from '../utils/validators.js';

/**
 * GET /api/categories
 * Public; returns all categories sorted alphabetically by name.
 */
export const getCategories = async (req, res, next) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.status(200).json({
      success: true,
      data: categories,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/categories
 * Admin only; creates a new category with auto-generated slug when omitted.
 */
export const createCategory = async (req, res, next) => {
  try {
    const { name, slug, description } = req.body || {};

    if (!isNonEmptyString(name)) {
      return next(new AppError('Category name is required', 400));
    }

    const trimmedName = name.trim();
    const rawSlug = isNonEmptyString(slug) ? slug : trimmedName;
    const normalizedSlug = slugify(rawSlug);
    if (!normalizedSlug) {
      return next(new AppError('Category slug must contain alphanumeric characters', 400));
    }

    if (description !== undefined && typeof description !== 'string') {
      return next(new AppError('Description must be a string', 400));
    }

    const existing = await Category.findOne({
      $or: [{ name: trimmedName }, { slug: normalizedSlug }],
    });
    if (existing) {
      return next(new AppError('Category with this name or slug already exists', 409));
    }

    const category = await Category.create({
      name: trimmedName,
      slug: normalizedSlug,
      description: typeof description === 'string' ? description.trim() : '',
    });

    return res.status(201).json({
      success: true,
      message: 'Category created successfully',
      data: category,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/categories/:id
 * Admin only; updates category name, slug, and description.
 */
export const updateCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new AppError('Category not found', 404));
    }

    const { name, slug, description } = req.body || {};
    let hasUpdates = false;

    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'name')) {
      if (!isNonEmptyString(name)) {
        return next(new AppError('Category name must be a non-empty string', 400));
      }
      category.name = name.trim();
      hasUpdates = true;
    }

    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'slug')) {
      if (!isNonEmptyString(slug)) {
        return next(new AppError('Category slug must be a non-empty string', 400));
      }
      const normalizedSlug = slugify(slug);
      if (!normalizedSlug) {
        return next(new AppError('Category slug must contain alphanumeric characters', 400));
      }
      category.slug = normalizedSlug;
      hasUpdates = true;
    }

    if (Object.prototype.hasOwnProperty.call(req.body || {}, 'description')) {
      if (typeof description !== 'string') {
        return next(new AppError('Description must be a string', 400));
      }
      category.description = description.trim();
      hasUpdates = true;
    }

    if (!hasUpdates) {
      return next(new AppError('No valid category fields provided for update', 400));
    }

    await category.save();

    return res.status(200).json({
      success: true,
      message: 'Category updated successfully',
      data: category,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/categories/:id
 * Admin only; blocks deletion with 400 if any product references the category.
 */
export const deleteCategory = async (req, res, next) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) {
      return next(new AppError('Category not found', 404));
    }

    const referencingCount = await Product.countDocuments({ categoryId: category._id });
    if (referencingCount > 0) {
      return next(
        new AppError(
          'Cannot delete category while products are still assigned to it',
          400
        )
      );
    }

    await category.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Category deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
};
