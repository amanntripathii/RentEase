const express = require('express');
const router = express.Router();
const { dashboard } = require('../controllers/analytics.controller');
const { adminProtect } = require('../middlewares/admin.middleware');

router.use(adminProtect);
router.get('/dashboard', dashboard);

module.exports = router;
