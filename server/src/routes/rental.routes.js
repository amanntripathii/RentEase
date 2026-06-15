const express = require('express');
const router = express.Router();
const { index, show, returnRequest, extend } = require('../controllers/rental.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);

router.get('/', index);
router.get('/:id', show);
router.post('/:id/return-request', returnRequest);
router.post('/:id/extend', extend);

module.exports = router;
