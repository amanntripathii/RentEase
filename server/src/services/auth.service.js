const bcrypt = require('bcryptjs');
const { findUserByEmail, createUser, findUserById, findUserByPhone } = require('../db/queries/user.queries');
const { findAdminByEmail } = require('../db/queries/admin.queries');
const { generateToken } = require('../utils/jwt');
const { AppError } = require('../utils/helpers');

const SALT_ROUNDS = 12;

/**
 * Register a new customer
 */
const registerUser = async ({ name, email, password, phone, profilePic }) => {
  // Check duplicate email
  const existing = await findUserByEmail(email);
  if (existing) throw new AppError('An account with this email already exists.', 409);

  // Check duplicate phone
  if (phone) {
    const existingPhone = await findUserByPhone(phone);
    if (existingPhone) throw new AppError('An account with this phone number already exists.', 409);
  }

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const user = await createUser({ name, email, passwordHash, phone, profilePic });

  const token = generateToken({ id: user.id, email: user.email, role: 'user' });
  return { user, token };
};

/**
 * Login a customer
 */
const loginUser = async ({ email, password }) => {
  const user = await findUserByEmail(email);
  if (!user) throw new AppError('Invalid email or password.', 401);
  if (!user.is_active) throw new AppError('Your account has been disabled. Please contact support.', 403);

  const isMatch = await bcrypt.compare(password, user.password_hash);
  if (!isMatch) throw new AppError('Invalid email or password.', 401);

  const token = generateToken({ id: user.id, email: user.email, role: 'user' });
  const { password_hash, ...safeUser } = user;
  return { user: safeUser, token };
};

/**
 * Login an admin
 */
const loginAdmin = async ({ email, password }) => {
  const admin = await findAdminByEmail(email);
  if (!admin) throw new AppError('Invalid admin credentials.', 401);

  const isMatch = await bcrypt.compare(password, admin.password_hash);
  if (!isMatch) throw new AppError('Invalid admin credentials.', 401);

  const token = generateToken({ id: admin.id, email: admin.email, role: 'admin' });
  const { password_hash, ...safeAdmin } = admin;
  return { admin: safeAdmin, token };
};

/**
 * Get current user profile
 */
const getMe = async (userId) => {
  const user = await findUserById(userId);
  if (!user) throw new AppError('User not found.', 404);
  const { password_hash, ...safeUser } = user;
  return safeUser;
};

/**
 * Register a new admin
 */
const registerAdmin = async ({ name, email, password }) => {
  const existing = await findAdminByEmail(email);
  if (existing) throw new AppError('An admin account with this email already exists.', 409);

  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const admin = await require('../db/queries/admin.queries').createAdmin({ name, email, passwordHash });

  const token = generateToken({ id: admin.id, email: admin.email, role: 'admin' });
  return { admin, token };
};

module.exports = { registerUser, loginUser, loginAdmin, getMe, registerAdmin };
