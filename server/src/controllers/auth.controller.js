const { registerUser, loginUser, getMe } = require('../services/auth.service');
const { asyncHandler, sendSuccess } = require('../utils/helpers');

const register = asyncHandler(async (req, res) => {
  const { name, email, password, phone } = req.body;
  let profilePic = null;
  if (req.file) {
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      req.file.path = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }
    profilePic = req.file.path;
  }
  const result = await registerUser({ name, email, password, phone, profilePic });
  sendSuccess(res, result, 'Registration successful', 201);
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const result = await loginUser({ email, password });
  sendSuccess(res, result, 'Login successful');
});

const me = asyncHandler(async (req, res) => {
  const user = await getMe(req.user.id);
  sendSuccess(res, { user }, 'User profile retrieved');
});

module.exports = { register, login, me };
