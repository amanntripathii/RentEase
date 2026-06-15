const db = require('../../config/db');

const getRentalsByUser = async (userId, { status, limit = 10, offset = 0 }) => {
  const conditions = [`r.user_id = $1`];
  const values = [userId];
  let idx = 2;

  if (status) { conditions.push(`r.status = $${idx++}`); values.push(status); }

  const res = await db.query(
    `SELECT r.*, p.name as product_name, p.image_url as product_image,
            p.brand, p.category, p.subcategory,
            o.delivery_address
     FROM rentals r
     JOIN products p ON r.product_id = p.id
     JOIN order_items oi ON r.order_item_id = oi.id
     JOIN orders o ON oi.order_id = o.id
     WHERE ${conditions.join(' AND ')}
     ORDER BY r.created_at DESC
     LIMIT $${idx++} OFFSET $${idx}`,
    [...values, limit, offset]
  );

  const count = await db.query(
    `SELECT COUNT(*) FROM rentals r WHERE ${conditions.join(' AND ')}`,
    values
  );
  return { rentals: res.rows, total: parseInt(count.rows[0].count) };
};

const getRentalById = async (id, userId = null) => {
  let query = `
    SELECT r.*, p.name as product_name, p.image_url as product_image,
           p.brand, p.category, p.monthly_rent as current_monthly_rent,
           u.name as user_name, u.email as user_email, u.phone as user_phone,
           o.delivery_address
    FROM rentals r
    JOIN products p ON r.product_id = p.id
    JOIN users u ON r.user_id = u.id
    JOIN order_items oi ON r.order_item_id = oi.id
    JOIN orders o ON oi.order_id = o.id
    WHERE r.id = $1`;
  const values = [id];

  if (userId) { query += ` AND r.user_id = $2`; values.push(userId); }

  const res = await db.query(query, values);
  return res.rows[0] || null;
};

const getAllRentals = async (adminId, { status, userId, limit = 20, offset = 0 }) => {
  const conditions = ['p.admin_id = $1'];
  const values = [adminId];
  let idx = 2;

  if (status) { conditions.push(`r.status = $${idx++}`); values.push(status); }
  if (userId) { conditions.push(`r.user_id = $${idx++}`); values.push(userId); }

  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const res = await db.query(
    `SELECT r.*, p.name as product_name, p.image_url as product_image,
            u.name as user_name, u.email as user_email
     FROM rentals r
     JOIN products p ON r.product_id = p.id
     JOIN users u ON r.user_id = u.id
     ${where}
     ORDER BY r.created_at DESC
     LIMIT $${idx++} OFFSET $${idx}`,
    [...values, limit, offset]
  );

  const count = await db.query(`
     SELECT COUNT(*) 
     FROM rentals r 
     JOIN products p ON r.product_id = p.id 
     ${where}`, values);
  return { rentals: res.rows, total: parseInt(count.rows[0].count) };
};

const updateRentalStatus = async (id, status, extraFields = {}) => {
  const fields = [`status = $1`];
  const values = [status];
  let idx = 2;

  if (extraFields.damage_notes !== undefined) { fields.push(`damage_notes = $${idx++}`); values.push(extraFields.damage_notes === '' ? null : extraFields.damage_notes); }
  if (extraFields.damage_deduction !== undefined) { fields.push(`damage_deduction = $${idx++}`); values.push(extraFields.damage_deduction === '' ? null : extraFields.damage_deduction); }
  if (extraFields.admin_notes !== undefined) { fields.push(`admin_notes = $${idx++}`); values.push(extraFields.admin_notes === '' ? null : extraFields.admin_notes); }
  if (extraFields.extended_end_date) { fields.push(`extended_end_date = $${idx++}`); values.push(extraFields.extended_end_date); }
  if (extraFields.extension_months !== undefined) { fields.push(`extension_months = $${idx++}`); values.push(extraFields.extension_months); }
  if (extraFields.start_date) { fields.push(`start_date = $${idx++}`); values.push(extraFields.start_date); }

  values.push(id);
  const res = await db.query(
    `UPDATE rentals SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return res.rows[0];
};

module.exports = { getRentalsByUser, getRentalById, getAllRentals, updateRentalStatus };
