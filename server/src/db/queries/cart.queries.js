const db = require('../../config/db');

const getCartItems = async (userId) => {
  const res = await db.query(
    `SELECT ci.id, ci.quantity, ci.rental_duration_months, ci.created_at,
            p.id as product_id, p.name, p.description, p.image_url,
            p.monthly_rent, p.security_deposit, p.quantity_available, p.brand, p.category, p.subcategory
     FROM cart_items ci
     JOIN products p ON ci.product_id = p.id
     WHERE ci.user_id = $1 AND p.is_active = TRUE
     ORDER BY ci.created_at DESC`,
    [userId]
  );
  return res.rows;
};

const getCartItem = async (userId, productId) => {
  const res = await db.query(
    `SELECT * FROM cart_items WHERE user_id = $1 AND product_id = $2`,
    [userId, productId]
  );
  return res.rows[0] || null;
};

const getCartItemById = async (id, userId) => {
  const res = await db.query(
    `SELECT * FROM cart_items WHERE id = $1 AND user_id = $2`,
    [id, userId]
  );
  return res.rows[0] || null;
};

const upsertCartItem = async (userId, productId, quantity, rentalDurationMonths) => {
  const res = await db.query(
    `INSERT INTO cart_items (user_id, product_id, quantity, rental_duration_months)
     VALUES ($1, $2, $3, $4)
     ON CONFLICT (user_id, product_id)
     DO UPDATE SET quantity = $3, rental_duration_months = $4, updated_at = NOW()
     RETURNING *`,
    [userId, productId, quantity, rentalDurationMonths]
  );
  return res.rows[0];
};

const updateCartItem = async (id, userId, { quantity, rental_duration_months }) => {
  const fields = [];
  const values = [];
  let idx = 1;

  if (quantity !== undefined) { fields.push(`quantity = $${idx++}`); values.push(quantity); }
  if (rental_duration_months !== undefined) { fields.push(`rental_duration_months = $${idx++}`); values.push(rental_duration_months); }

  if (!fields.length) return null;
  values.push(id, userId);

  const res = await db.query(
    `UPDATE cart_items SET ${fields.join(', ')}, updated_at = NOW()
     WHERE id = $${idx++} AND user_id = $${idx} RETURNING *`,
    values
  );
  return res.rows[0];
};

const deleteCartItem = async (id, userId) => {
  await db.query(`DELETE FROM cart_items WHERE id = $1 AND user_id = $2`, [id, userId]);
};

const clearCart = async (userId) => {
  await db.query(`DELETE FROM cart_items WHERE user_id = $1`, [userId]);
};

module.exports = {
  getCartItems, getCartItem, getCartItemById, upsertCartItem,
  updateCartItem, deleteCartItem, clearCart,
};
