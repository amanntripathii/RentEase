const db = require('../../config/db');

const createTicket = async ({ userId, rentalId, title, description }) => {
  const res = await db.query(
    `INSERT INTO maintenance_tickets (user_id, rental_id, title, description)
     VALUES ($1,$2,$3,$4) RETURNING *`,
    [userId, rentalId, title, description]
  );
  return res.rows[0];
};

const getTicketsByUser = async (userId, { status, limit = 10, offset = 0 }) => {
  const conditions = [`mt.user_id = $1`];
  const values = [userId];
  let idx = 2;

  if (status) { conditions.push(`mt.status = $${idx++}`); values.push(status); }

  const res = await db.query(
    `SELECT mt.*, p.name as product_name, p.image_url as product_image
     FROM maintenance_tickets mt
     JOIN rentals r ON mt.rental_id = r.id
     JOIN products p ON r.product_id = p.id
     WHERE ${conditions.join(' AND ')}
     ORDER BY mt.created_at DESC
     LIMIT $${idx++} OFFSET $${idx}`,
    [...values, limit, offset]
  );
  const count = await db.query(`SELECT COUNT(*) FROM maintenance_tickets mt WHERE ${conditions.join(' AND ')}`, values);
  return { tickets: res.rows, total: parseInt(count.rows[0].count) };
};

const getAllTickets = async (adminId, { status, limit = 20, offset = 0 }) => {
  const conditions = ['p.admin_id = $1'];
  const values = [adminId];
  let idx = 2;

  if (status) { conditions.push(`mt.status = $${idx++}`); values.push(status); }
  const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const res = await db.query(
    `SELECT mt.*, u.name as user_name, u.email as user_email,
            p.name as product_name
     FROM maintenance_tickets mt
     JOIN users u ON mt.user_id = u.id
     JOIN rentals r ON mt.rental_id = r.id
     JOIN products p ON r.product_id = p.id
     ${where}
     ORDER BY mt.created_at DESC
     LIMIT $${idx++} OFFSET $${idx}`,
    [...values, limit, offset]
  );
  
  const count = await db.query(`
     SELECT COUNT(*) 
     FROM maintenance_tickets mt 
     JOIN rentals r ON mt.rental_id = r.id
     JOIN products p ON r.product_id = p.id
     ${where}`, values);
  return { tickets: res.rows, total: parseInt(count.rows[0].count) };
};

const getTicketById = async (id) => {
  const res = await db.query(
    `SELECT mt.*, u.name as user_name, u.email as user_email, p.name as product_name
     FROM maintenance_tickets mt
     JOIN users u ON mt.user_id = u.id
     JOIN rentals r ON mt.rental_id = r.id
     JOIN products p ON r.product_id = p.id
     WHERE mt.id = $1`,
    [id]
  );
  return res.rows[0] || null;
};

const updateTicket = async (id, { status, admin_response }) => {
  const fields = [];
  const values = [];
  let idx = 1;

  if (status) { fields.push(`status = $${idx++}`); values.push(status); }
  if (admin_response !== undefined) { fields.push(`admin_response = $${idx++}`); values.push(admin_response); }
  if (status === 'resolved') { fields.push(`resolved_at = NOW()`); }

  values.push(id);
  const res = await db.query(
    `UPDATE maintenance_tickets SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return res.rows[0];
};

module.exports = { createTicket, getTicketsByUser, getAllTickets, getTicketById, updateTicket };
