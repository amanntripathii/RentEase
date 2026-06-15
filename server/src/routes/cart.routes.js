const express = require('express');
const router = express.Router();
const { index, add, update, remove } = require('../controllers/cart.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect); // All cart routes require auth

router.get('/', index);
router.post('/', add);
router.put('/:id', update);
router.delete('/:id', remove);

module.exports = router;
