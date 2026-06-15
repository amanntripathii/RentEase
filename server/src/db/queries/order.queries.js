const db = require('../../config/db');

const createOrder = async (client, { userId, addressId, deliveryAddress, totalRent, totalDeposit, grandTotal, deliveryDate }) => {
  const res = await client.query(
    `INSERT INTO orders (user_id, address_id, delivery_address, total_rent, total_deposit, grand_total, status, delivery_date)
     VALUES ($1,$2,$3,$4,$5,$6,'confirmed',$7) RETURNING *`,
    [userId, addressId, JSON.stringify(deliveryAddress), totalRent, totalDeposit, grandTotal, deliveryDate]
  );
  return res.rows[0];
};

const createOrderItem = async (client, { orderId, productId, quantity, monthlyRent, securityDeposit, rentalDurationMonths }) => {
  const res = await client.query(
    `INSERT INTO order_items (order_id, product_id, quantity, monthly_rent, security_deposit, rental_duration_months)
     VALUES ($1,$2,$3,$4,$5,$6) RETURNING *`,
    [orderId, productId, quantity, monthlyRent, securityDeposit, rentalDurationMonths]
  );
  return res.rows[0];
};

const getOrdersByUser = async (userId, { limit = 10, offset = 0 }) => {
  const res = await db.query(
    `SELECT o.*, 
            JSON_AGG(
              JSON_BUILD_OBJECT(
                'id', oi.id, 'product_id', oi.product_id, 'quantity', oi.quantity,
                'monthly_rent', oi.monthly_rent, 'security_deposit', oi.security_deposit,
                'rental_duration_months', oi.rental_duration_months,
                'product_name', p.name, 'product_image', p.image_url,
                'status', r.status
              )
            ) as items
     FROM orders o
     LEFT JOIN order_items oi ON oi.order_id = o.id
     LEFT JOIN products p ON p.id = oi.product_id
     LEFT JOIN rentals r ON r.order_item_id = oi.id
     WHERE o.user_id = $1
     GROUP BY o.id
     ORDER BY o.created_at DESC
     LIMIT $2 OFFSET $3`,
    [userId, limit, offset]
  );
  const count = await db.query(`SELECT COUNT(*) FROM orders WHERE user_id = $1`, [userId]);
  return { orders: res.rows, total: parseInt(count.rows[0].count) };
};

const getOrderById = async (orderId, userId = null) => {
  let query = `
    SELECT o.*,
           JSON_AGG(
             JSON_BUILD_OBJECT(
               'id', oi.id, 'product_id', oi.product_id, 'quantity', oi.quantity,
               'monthly_rent', oi.monthly_rent, 'security_deposit', oi.security_deposit,
               'rental_duration_months', oi.rental_duration_months,
               'product_name', p.name, 'product_image', p.image_url,
               'status', r.status
             )
           ) as items
    FROM orders o
    LEFT JOIN order_items oi ON oi.order_id = o.id
    LEFT JOIN products p ON p.id = oi.product_id
    LEFT JOIN rentals r ON r.order_item_id = oi.id
    WHERE o.id = $1`;
  const values = [orderId];

  if (userId) { query += ` AND o.user_id = $2`; values.push(userId); }
  query += ` GROUP BY o.id`;

  const res = await db.query(query, values);
  return res.rows[0] || null;
};

const getAllOrders = async (adminId, { limit = 20, offset = 0, status }) => {
  const conditions = ['p.admin_id = $1'];
  const values = [adminId];
  let idx = 2;

  if (status) { conditions.push(`o.status = $${idx++}`); values.push(status); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const res = await db.query(
    `SELECT o.id, o.user_id, o.address_id, o.delivery_address, o.status, o.delivery_date, 
            o.payment_method, o.payment_status, o.notes, o.created_at, o.updated_at,
            u.name as user_name, u.email as user_email,
            SUM(oi.monthly_rent * oi.quantity * oi.rental_duration_months) as total_rent,
            SUM(oi.security_deposit * oi.quantity) as total_deposit,
            SUM((oi.monthly_rent * oi.quantity * oi.rental_duration_months) + (oi.security_deposit * oi.quantity)) as grand_total,
            JSON_AGG(
              JSON_BUILD_OBJECT(
                'id', oi.id, 'product_id', oi.product_id, 'quantity', oi.quantity,
                'monthly_rent', oi.monthly_rent, 'security_deposit', oi.security_deposit,
                'rental_duration_months', oi.rental_duration_months,
                'product_name', p.name, 'product_image', p.image_url
              )
            ) as items
     FROM orders o
     JOIN users u ON u.id = o.user_id
     JOIN order_items oi ON oi.order_id = o.id
     JOIN products p ON oi.product_id = p.id
     ${where}
     GROUP BY o.id, u.name, u.email
     ORDER BY o.created_at DESC
     LIMIT $${idx++} OFFSET $${idx}`,
    [...values, limit, offset]
  );
  
  const count = await db.query(`
    SELECT COUNT(DISTINCT o.id) 
    FROM orders o
    JOIN order_items oi ON oi.order_id = o.id
    JOIN products p ON oi.product_id = p.id
    ${where}`, values);

  return { orders: res.rows, total: parseInt(count.rows[0].count) };
};

module.exports = { createOrder, createOrderItem, getOrdersByUser, getOrderById, getAllOrders };
