const { verifyToken } = require('../utils/jwt');
const { AppError, asyncHandler } = require('../utils/helpers');
const { findUserById } = require('../db/queries/user.queries');
const { findAdminById } = require('../db/queries/admin.queries');

/**
 * Middleware to protect customer routes.
 * Expects: Authorization: Bearer <token>
 */
const protect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Authentication required. Please login.', 401);
  }

  const token = authHeader.split(' ')[1];
  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Session expired. Please login again.', 401);
    }
    throw new AppError('Invalid token. Please login again.', 401);
  }

  if (decoded.role !== 'user') {
    throw new AppError('Access denied.', 403);
  }

  const user = await findUserById(decoded.id);
  if (!user) throw new AppError('User not found.', 401);
  if (!user.is_active) throw new AppError('Your account has been disabled.', 403);

  req.user = user;
  next();
});

/**
 * Optional auth — attaches user if token is present, but doesn't block.
 */
const optionalAuth = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    try {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      if (decoded.role === 'user') {
        const user = await findUserById(decoded.id);
        if (user && user.is_active) req.user = user;
      }
    } catch {
      // Silent — optional auth doesn't block
    }
  }
  next();
});

module.exports = { protect, optionalAuth };
