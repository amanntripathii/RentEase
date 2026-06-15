const express = require('express');
const router = express.Router();
const { create, index } = require('../controllers/maintenance.controller');
const { protect } = require('../middlewares/auth.middleware');

router.use(protect);

router.post('/', create);
router.get('/', index);

module.exports = router;
