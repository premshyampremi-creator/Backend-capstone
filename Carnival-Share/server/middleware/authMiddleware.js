import jwt from 'jsonwebtoken';
import User from '../models/User.js';
import AppError from '../utils/AppError.js';

/**
 * Authenticate requests via Authorization: Bearer <token>.
 * Attaches the active user (without passwordHash) to req.user.
 */
export const verifyJWT = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return next(new AppError('Unauthorized: No Bearer token provided', 401));
    }

    const token = authHeader.slice(7).trim();
    if (!token) {
      return next(new AppError('Unauthorized: Empty Bearer token', 401));
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return next(new AppError('Server configuration error: JWT_SECRET missing', 500));
    }

    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id).select('-passwordHash');
    if (!user) {
      return next(new AppError('Unauthorized: User not found', 401));
    }

    req.user = user;
    return next();
  } catch (error) {
    return next(error);
  }
};

/**
 * Restrict route access to authenticated users with role === 'admin'.
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new AppError('Forbidden: Admin access required', 403));
  }
  return next();
};
