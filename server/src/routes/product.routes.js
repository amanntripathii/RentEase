const express = require('express');
const router = express.Router();
const { index, show, create, update, remove, brands } = require('../controllers/product.controller');
const { adminProtect } = require('../middlewares/admin.middleware');
const { upload } = require('../middlewares/upload.middleware');

// Public routes
router.get('/', index);
router.get('/brands', brands);
router.get('/:id', show);

// Admin-only routes
router.post('/', adminProtect, upload.single('image'), create);
router.put('/:id', adminProtect, upload.single('image'), update);
router.delete('/:id', adminProtect, remove);

module.exports = router;
