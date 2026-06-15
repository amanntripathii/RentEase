const express = require('express');
const router = express.Router();
const { login, getUsers, disableUser } = require('../controllers/admin.controller');
const { adminIndex: rentalAdminIndex, adminUpdate: rentalAdminUpdate } = require('../controllers/rental.controller');
const { adminIndex: maintenanceAdminIndex, adminUpdate: maintenanceAdminUpdate } = require('../controllers/maintenance.controller');
const { adminIndex: orderAdminIndex } = require('../controllers/order.controller');
const { adminProtect } = require('../middlewares/admin.middleware');
const { body, validationResult } = require('express-validator');

const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ success: false, message: errors.array()[0].msg });
  next();
};

// Public admin login
router.post('/login',
  [
    body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
    body('password').notEmpty().withMessage('Password required'),
  ],
  validate,
  login
);

// Public admin register
router.post('/register',
  [
    body('name').trim().notEmpty().withMessage('Name is required').isLength({ max: 100 }),
    body('email').isEmail().withMessage('Valid email required').normalizeEmail(),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  ],
  validate,
  require('../controllers/admin.controller').register
);

// All routes below require admin auth
router.use(adminProtect);

// User management
router.get('/users', getUsers);
router.put('/users/:id', disableUser);

// Product management
router.get('/products', require('../controllers/product.controller').adminIndex);

// Rental management
router.get('/rentals', rentalAdminIndex);
router.put('/rentals/:id', rentalAdminUpdate);

// Order management
router.get('/orders', orderAdminIndex);

// Maintenance management
router.get('/maintenance', maintenanceAdminIndex);
router.put('/maintenance/:id', maintenanceAdminUpdate);

module.exports = router;
