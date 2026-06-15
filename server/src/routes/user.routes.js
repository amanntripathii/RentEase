const express = require('express');
const router = express.Router();
const { getUsers, disableUser } = require('../controllers/admin.controller');
const { protect } = require('../middlewares/auth.middleware');

// Customer profile update
const { asyncHandler, sendSuccess } = require('../utils/helpers');
const { updateUser, findUserById, findUserByPhone } = require('../db/queries/user.queries');
const bcrypt = require('bcryptjs');

const { upload } = require('../middlewares/upload.middleware');

const updateProfile = asyncHandler(async (req, res) => {
  const { name, phone, currentPassword, newPassword } = req.body;
  const userId = req.user.id;
  const updateData = {};

  if (name) updateData.name = name;
  if (phone) {
    const existingPhone = await findUserByPhone(phone);
    if (existingPhone && existingPhone.id !== userId) {
      return res.status(409).json({ success: false, message: 'This phone number is already registered to another account.' });
    }
    updateData.phone = phone;
  }

  if (req.file) {
    if (!process.env.CLOUDINARY_CLOUD_NAME) {
      req.file.path = `${req.protocol}://${req.get('host')}/uploads/${req.file.filename}`;
    }
    updateData.profilePic = req.file.path;
  }

  if (newPassword) {
    const user = await findUserById(userId);
    const isMatch = await bcrypt.compare(currentPassword || '', user.password_hash);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Current password is incorrect.' });
    }
    updateData.passwordHash = await bcrypt.hash(newPassword, 12);
  }

  const updated = await updateUser(userId, updateData);
  sendSuccess(res, { user: updated || req.user }, 'Profile updated');
});

router.put('/profile', protect, upload.single('profile_pic'), updateProfile);

module.exports = router;
