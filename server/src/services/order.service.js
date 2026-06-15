const { getClient } = require('../config/db');
const db = require('../config/db');
const { getCartItems, clearCart } = require('../db/queries/cart.queries');
const { createOrder, createOrderItem, getOrdersByUser, getOrderById, getAllOrders } = require('../db/queries/order.queries');
const { getProductById } = require('../db/queries/product.queries');
const { AppError } = require('../utils/helpers');

/**
 * Checkout — creates order + order_items + rentals in a transaction
 */
const checkout = async (userId, { deliveryAddress, deliveryDate }) => {
  const cartItems = await getCartItems(userId);
  if (!cartItems.length) throw new AppError('Your cart is empty.', 400);

  // Validate stock for all items
  for (const item of cartItems) {
    const product = await getProductById(item.product_id);
    if (!product || !product.is_active) {
      throw new AppError(`Product "${item.name}" is no longer available.`, 400);
    }
    if (product.quantity_available < item.quantity) {
      throw new AppError(`Insufficient stock for "${item.name}". Only ${product.quantity_available} available.`, 400);
    }
  }

  // Calculate totals
  let totalRent = 0;
  let totalDeposit = 0;
  for (const item of cartItems) {
    totalRent += parseFloat(item.monthly_rent) * item.quantity * item.rental_duration_months;
    totalDeposit += parseFloat(item.security_deposit) * item.quantity;
  }
  const grandTotal = totalRent + totalDeposit;

  const client = await getClient();
  try {
    await client.query('BEGIN');

    // Create order
    const order = await createOrder(client, {
      userId,
      addressId: null,
      deliveryAddress,
      totalRent: totalRent.toFixed(2),
      totalDeposit: totalDeposit.toFixed(2),
      grandTotal: grandTotal.toFixed(2),
      deliveryDate,
    });

    const startDate = new Date(deliveryDate);
    const rentalRecords = [];

    // Create order items + rentals + reduce inventory
    for (const item of cartItems) {
      const orderItem = await createOrderItem(client, {
        orderId: order.id,
        productId: item.product_id,
        quantity: item.quantity,
        monthlyRent: item.monthly_rent,
        securityDeposit: item.security_deposit,
        rentalDurationMonths: item.rental_duration_months,
      });

      const endDate = new Date(startDate);
      endDate.setMonth(endDate.getMonth() + item.rental_duration_months);

      // Create rental record
      const rentalRes = await client.query(
        `INSERT INTO rentals (order_item_id, user_id, product_id, quantity, monthly_rent, security_deposit,
           rental_duration_months, status, start_date, end_date)
         VALUES ($1,$2,$3,$4,$5,$6,$7,'confirmed',$8,$9) RETURNING *`,
        [orderItem.id, userId, item.product_id, item.quantity, item.monthly_rent,
         item.security_deposit, item.rental_duration_months,
         startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]]
      );
      rentalRecords.push(rentalRes.rows[0]);

      // Reduce inventory
      await client.query(
        `UPDATE products SET quantity_available = quantity_available - $1 WHERE id = $2`,
        [item.quantity, item.product_id]
      );
    }

    // Clear cart
    await client.query(`DELETE FROM cart_items WHERE user_id = $1`, [userId]);

    await client.query('COMMIT');
    return { order, rentals: rentalRecords };
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
};

const getUserOrders = async (userId, query) => {
  const { page = 1, limit = 10 } = query;
  const parsedLimit = Math.min(parseInt(limit), 50);
  const offset = (parseInt(page) - 1) * parsedLimit;
  const { orders, total } = await getOrdersByUser(userId, { limit: parsedLimit, offset });
  return { orders, pagination: { total, page: parseInt(page), limit: parsedLimit, totalPages: Math.ceil(total / parsedLimit) } };
};

const getOrder = async (orderId, userId) => {
  const order = await getOrderById(orderId, userId);
  if (!order) throw new AppError('Order not found.', 404);
  return order;
};

const getAllOrdersAdmin = async (adminId, query) => {
  const { page = 1, limit = 20, status } = query;
  const parsedLimit = Math.min(parseInt(limit), 100);
  const offset = (parseInt(page) - 1) * parsedLimit;
  const { orders, total } = await getAllOrders(adminId, { limit: parsedLimit, offset, status });
  return { orders, pagination: { total, page: parseInt(page), limit: parsedLimit, totalPages: Math.ceil(total / parsedLimit) } };
};

module.exports = { checkout, getUserOrders, getOrder, getAllOrdersAdmin };
