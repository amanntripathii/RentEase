const { getDashboard } = require('../services/analytics.service');
const { asyncHandler, sendSuccess } = require('../utils/helpers');

const dashboard = asyncHandler(async (req, res) => {
  const data = await getDashboard(req.admin.id);
  sendSuccess(res, data, 'Analytics retrieved');
});

module.exports = { dashboard };
