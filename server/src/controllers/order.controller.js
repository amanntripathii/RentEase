const { checkout, getUserOrders, getOrder, getAllOrdersAdmin } = require('../services/order.service');
const { asyncHandler, sendSuccess } = require('../utils/helpers');

const create = asyncHandler(async (req, res) => {
  const result = await checkout(req.user.id, req.body);
  sendSuccess(res, result, 'Order placed successfully', 201);
});

const index = asyncHandler(async (req, res) => {
  const result = await getUserOrders(req.user.id, req.query);
  sendSuccess(res, result, 'Orders retrieved');
});

const show = asyncHandler(async (req, res) => {
  const order = await getOrder(req.params.id, req.user.id);
  sendSuccess(res, { order }, 'Order retrieved');
});

// Admin: get all orders
const adminIndex = asyncHandler(async (req, res) => {
  const result = await getAllOrdersAdmin(req.admin.id, req.query);
  sendSuccess(res, result, 'Orders retrieved');
});

module.exports = { create, index, show, adminIndex };
