import jwt from 'jsonwebtoken';

/**
 * Sign a stateless JWT access token for an authenticated user.
 * @param {object} user - User document with _id and role.
 * @returns {string} Signed JWT string.
 */
const generateToken = (user) => {
  const secret = process.env.JWT_SECRET;
  if (!secret) {
    throw new Error('JWT_SECRET is not configured in environment variables');
  }

  return jwt.sign(
    {
      id: user._id.toString(),
      role: user.role,
    },
    secret,
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    }
  );
};

export default generateToken;
