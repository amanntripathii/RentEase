const { getCart, addToCart, updateItem, removeItem } = require('../services/cart.service');
const { asyncHandler, sendSuccess } = require('../utils/helpers');

const index = asyncHandler(async (req, res) => {
  const cart = await getCart(req.user.id);
  sendSuccess(res, cart, 'Cart retrieved');
});

const add = asyncHandler(async (req, res) => {
  const cart = await addToCart(req.user.id, req.body);
  sendSuccess(res, cart, 'Item added to cart', 201);
});

const update = asyncHandler(async (req, res) => {
  const cart = await updateItem(req.user.id, req.params.id, req.body);
  sendSuccess(res, cart, 'Cart updated');
});

const remove = asyncHandler(async (req, res) => {
  const cart = await removeItem(req.user.id, req.params.id);
  sendSuccess(res, cart, 'Item removed from cart');
});

module.exports = { index, add, update, remove };
