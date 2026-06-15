const express = require('express');
const router = express.Router();
const { register, login, me } = require('../controllers/auth.controller');
const { protect } = require('../middlewares/auth.middleware');
const { body, validationResult } = require('express-validator');

const { upload } = require('../middlewares/upload.middleware');

// Validation middleware
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({ success: false, message: errors.array()[0].msg });
  }
  next();
};

// POST /api/auth/register
router.post('/register',
  upload.single('profile_pic'),
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password')
      .isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
      .matches(/^(?=.*[A-Z])(?=.*\d)/).withMessage('Password must contain at least one uppercase letter and one number'),
    body('phone').optional({ values: 'falsy' }).isMobilePhone('any').withMessage('Valid phone number required'),
  ],
  validate,
  register
);

// POST /api/auth/login
router.post('/login',
  [
    body('email').isEmail().withMessage('Valid email is required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  validate,
  login
);

// GET /api/auth/me
router.get('/me', protect, me);

module.exports = router;
