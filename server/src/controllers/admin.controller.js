const { loginAdmin } = require('../services/auth.service');
const { getAllUsers, updateUser } = require('../db/queries/user.queries');
const { asyncHandler, sendSuccess, AppError } = require('../utils/helpers');

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await loginAdmin({ email, password });
  sendSuccess(res, result, 'Admin login successful');
});

const getUsers = asyncHandler(async (req, res) => {
  const { search = '', page = 1, limit = 20 } = req.query;
  const parsedLimit = Math.min(parseInt(limit), 100);
  const offset = (parseInt(page) - 1) * parsedLimit;
  const { users, total } = await getAllUsers(req.admin.id, { search, limit: parsedLimit, offset });
  sendSuccess(res, {
    users,
    pagination: { total, page: parseInt(page), limit: parsedLimit, totalPages: Math.ceil(total / parsedLimit) }
  }, 'Users retrieved');
});

const disableUser = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { is_active } = req.body;
  const user = await updateUser(id, { isActive: is_active });
  if (!user) throw new AppError('User not found.', 404);
  sendSuccess(res, { user }, `User ${is_active ? 'enabled' : 'disabled'} successfully`);
});

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;
  const result = await require('../services/auth.service').registerAdmin({ name, email, password });
  sendSuccess(res, result, 'Admin registration successful', 201);
});

module.exports = { login, getUsers, disableUser, register };
