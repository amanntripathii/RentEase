const { verifyToken } = require('../utils/jwt');
const { AppError, asyncHandler } = require('../utils/helpers');
const { findAdminById } = require('../db/queries/admin.queries');

/**
 * Middleware to protect admin routes.
 * Expects: Authorization: Bearer <admin_token>
 */
const adminProtect = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    throw new AppError('Admin authentication required.', 401);
  }

  const token = authHeader.split(' ')[1];
  let decoded;
  try {
    decoded = verifyToken(token);
  } catch (err) {
    if (err.name === 'TokenExpiredError') {
      throw new AppError('Admin session expired. Please login again.', 401);
    }
    throw new AppError('Invalid admin token.', 401);
  }

  if (decoded.role !== 'admin') {
    throw new AppError('Admin access required.', 403);
  }

  const admin = await findAdminById(decoded.id);
  if (!admin) throw new AppError('Admin not found.', 401);

  req.admin = admin;
  next();
});

module.exports = { adminProtect };
