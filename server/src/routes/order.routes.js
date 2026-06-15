const express = require('express');
const router = express.Router();
const { create, index, show } = require('../controllers/order.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);

router.post('/', create);
router.get('/', index);
router.get('/:id', show);

module.exports = router;
