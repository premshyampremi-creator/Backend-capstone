import bcrypt from 'bcryptjs';
import User from '../models/User.js';
import Address from '../models/Address.js';
import AppError from '../utils/AppError.js';
import generateToken from '../utils/generateToken.js';
import {
  isNonEmptyString,
  isValidEmail,
  normalizeEmail,
  sanitizeUser,
  validateAddressInput,
} from '../utils/validators.js';

/**
 * Load an address by ID and ensure it belongs to the authenticated user.
 */
const findOwnedAddress = async (addressId, userId) => {
  const address = await Address.findById(addressId);
  if (!address) {
    throw new AppError('Address not found', 404);
  }
  if (address.userId.toString() !== userId.toString()) {
    throw new AppError('Forbidden: You do not have permission to access this address', 403);
  }
  return address;
};

/**
 * Reset isDefault on all existing default addresses owned by a user.
 */
const clearDefaultAddresses = async (userId, excludeAddressId = null) => {
  const filter = { userId, isDefault: true };
  if (excludeAddressId) {
    filter._id = { $ne: excludeAddressId };
  }
  await Address.updateMany(filter, { $set: { isDefault: false } });
};

/**
 * POST /api/auth/register
 * Public registration; always creates a customer account regardless of body.role.
 */
export const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body || {};

    if (!isNonEmptyString(name)) {
      return next(new AppError('Name is required', 400));
    }
    if (!isValidEmail(email)) {
      return next(new AppError('Valid email is required', 400));
    }
    if (typeof password !== 'string' || password.length < 6) {
      return next(new AppError('Password must be at least 6 characters long', 400));
    }

    const normalizedEmail = normalizeEmail(email);
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return next(new AppError('Email is already registered', 409));
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      passwordHash,
      role: 'customer',
    });

    const token = generateToken(user);
    return res.status(201).json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticate an existing user and issue a signed JWT.
 */
export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body || {};

    if (!isValidEmail(email) || typeof password !== 'string' || password.length === 0) {
      return next(new AppError('Valid email and password are required', 400));
    }

    const normalizedEmail = normalizeEmail(email);
    const user = await User.findOne({ email: normalizedEmail }).select('+passwordHash');

    if (!user || !(await bcrypt.compare(password, user.passwordHash))) {
      return next(new AppError('Invalid email or password', 401));
    }

    const token = generateToken(user);
    return res.status(200).json({
      success: true,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/auth/me
 * Return authenticated user's profile and saved delivery addresses.
 */
export const getMe = async (req, res, next) => {
  try {
    const addresses = await Address.find({ userId: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      user: sanitizeUser(req.user),
      addresses,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/logout
 * Stateless JWT logout acknowledgement endpoint.
 */
export const logout = async (req, res, next) => {
  try {
    return res.status(200).json({
      success: true,
      message: 'Logged out successfully',
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/auth/addresses
 * List all saved addresses belonging to the authenticated user.
 */
export const getAddresses = async (req, res, next) => {
  try {
    const addresses = await Address.find({ userId: req.user._id }).sort({
      isDefault: -1,
      createdAt: -1,
    });

    return res.status(200).json({
      success: true,
      data: addresses,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/addresses
 * Create a saved delivery address scoped to the authenticated user.
 */
export const createAddress = async (req, res, next) => {
  try {
    const { errors, sanitized } = validateAddressInput(req.body || {}, { partial: false });
    if (errors.length > 0) {
      return next(new AppError(errors.join(', '), 400));
    }

    if (sanitized.isDefault === true) {
      await clearDefaultAddresses(req.user._id);
    }

    const address = await Address.create({
      userId: req.user._id,
      ...sanitized,
    });

    return res.status(201).json({
      success: true,
      message: 'Address created successfully',
      data: address,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/auth/addresses/:id
 * Update an address owned by the authenticated user.
 */
export const updateAddress = async (req, res, next) => {
  try {
    const address = await findOwnedAddress(req.params.id, req.user._id);
    const { errors, sanitized } = validateAddressInput(req.body || {}, { partial: true });

    if (errors.length > 0) {
      return next(new AppError(errors.join(', '), 400));
    }
    if (Object.keys(sanitized).length === 0) {
      return next(new AppError('No valid address fields provided for update', 400));
    }

    if (sanitized.isDefault === true) {
      await clearDefaultAddresses(req.user._id, address._id);
    }

    Object.assign(address, sanitized);
    await address.save();

    return res.status(200).json({
      success: true,
      message: 'Address updated successfully',
      data: address,
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/auth/addresses/:id
 * Delete an address owned by the authenticated user.
 */
export const deleteAddress = async (req, res, next) => {
  try {
    const address = await findOwnedAddress(req.params.id, req.user._id);
    await address.deleteOne();

    return res.status(200).json({
      success: true,
      message: 'Address deleted successfully',
    });
  } catch (error) {
    return next(error);
  }
};
