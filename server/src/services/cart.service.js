const {
  getCartItems, getCartItem, getCartItemById, upsertCartItem,
  updateCartItem, deleteCartItem, clearCart,
} = require('../db/queries/cart.queries');
const { getProductById } = require('../db/queries/product.queries');
const { AppError } = require('../utils/helpers');

const calculateCartTotals = (items) => {
  let subtotalRent = 0;
  let totalDeposit = 0;

  for (const item of items) {
    subtotalRent += parseFloat(item.monthly_rent) * item.quantity * item.rental_duration_months;
    totalDeposit += parseFloat(item.security_deposit) * item.quantity;
  }

  return {
    subtotalRent: parseFloat(subtotalRent.toFixed(2)),
    totalDeposit: parseFloat(totalDeposit.toFixed(2)),
    grandTotal: parseFloat((subtotalRent + totalDeposit).toFixed(2)),
  };
};

const getCart = async (userId) => {
  const items = await getCartItems(userId);
  return { items, totals: calculateCartTotals(items) };
};

const addToCart = async (userId, { product_id, quantity = 1, rental_duration_months = 1 }) => {
  const product = await getProductById(product_id);
  if (!product) throw new AppError('Product not found.', 404);
  if (!product.is_active) throw new AppError('Product is no longer available.', 400);
  if (product.quantity_available < quantity) {
    throw new AppError(`Only ${product.quantity_available} unit(s) available.`, 400);
  }

  await upsertCartItem(userId, product_id, quantity, rental_duration_months);
  return getCart(userId);
};

const updateItem = async (userId, cartItemId, updates) => {
  const item = await getCartItemById(cartItemId, userId);
  if (!item) throw new AppError('Cart item not found.', 404);

  if (updates.quantity) {
    const product = await getProductById(item.product_id);
    if (product.quantity_available < updates.quantity) {
      throw new AppError(`Only ${product.quantity_available} unit(s) available.`, 400);
    }
  }

  await updateCartItem(cartItemId, userId, updates);
  return getCart(userId);
};

const removeItem = async (userId, cartItemId) => {
  const item = await getCartItemById(cartItemId, userId);
  if (!item) throw new AppError('Cart item not found.', 404);
  await deleteCartItem(cartItemId, userId);
  return getCart(userId);
};

const emptyCart = async (userId) => {
  await clearCart(userId);
};

module.exports = { getCart, addToCart, updateItem, removeItem, emptyCart, calculateCartTotals };
