const db = require('../../config/db');

const findUserByEmail = async (email) => {
  const res = await db.query('SELECT * FROM users WHERE email = $1', [email]);
  return res.rows[0] || null;
};

const findUserById = async (id) => {
  const res = await db.query('SELECT * FROM users WHERE id = $1', [id]);
  return res.rows[0] || null;
};

const findUserByPhone = async (phone) => {
  if (!phone) return null;
  const res = await db.query('SELECT * FROM users WHERE phone = $1', [phone]);
  return res.rows[0] || null;
};

const createUser = async ({ name, email, passwordHash, phone, profilePic }) => {
  const res = await db.query(
    `INSERT INTO users (name, email, password_hash, phone, profile_pic)
     VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, phone, profile_pic, is_active, created_at`,
    [name, email, passwordHash, phone, profilePic]
  );
  return res.rows[0];
};

const updateUser = async (id, fields) => {
  const updates = [];
  const values = [];
  let idx = 1;

  if (fields.name) { updates.push(`name = $${idx++}`); values.push(fields.name); }
  if (fields.phone) { updates.push(`phone = $${idx++}`); values.push(fields.phone); }
  if (fields.passwordHash) { updates.push(`password_hash = $${idx++}`); values.push(fields.passwordHash); }
  if (fields.isActive !== undefined) { updates.push(`is_active = $${idx++}`); values.push(fields.isActive); }
  if (fields.profilePic !== undefined) { updates.push(`profile_pic = $${idx++}`); values.push(fields.profilePic); }

  if (!updates.length) return null;
  values.push(id);

  const res = await db.query(
    `UPDATE users SET ${updates.join(', ')} WHERE id = $${idx} RETURNING id, name, email, phone, profile_pic, is_active, created_at`,
    values
  );
  return res.rows[0];
};

const getAllUsers = async (adminId, { search = '', limit = 20, offset = 0 }) => {
  const searchParam = `%${search}%`;
  const res = await db.query(
    `SELECT u.id, u.name, u.email, u.phone, u.profile_pic, u.is_active, u.created_at
     FROM users u
     WHERE (u.name ILIKE $1 OR u.email ILIKE $1)
       AND EXISTS (
         SELECT 1 FROM rentals r
         JOIN products p ON r.product_id = p.id
         WHERE r.user_id = u.id AND p.admin_id = $2
       )
     ORDER BY u.created_at DESC
     LIMIT $3 OFFSET $4`,
    [searchParam, adminId, limit, offset]
  );
  const count = await db.query(
    `SELECT COUNT(*) FROM users u 
     WHERE (u.name ILIKE $1 OR u.email ILIKE $1)
       AND EXISTS (
         SELECT 1 FROM rentals r
         JOIN products p ON r.product_id = p.id
         WHERE r.user_id = u.id AND p.admin_id = $2
       )`,
    [searchParam, adminId]
  );
  return { users: res.rows, total: parseInt(count.rows[0].count) };
};

module.exports = { findUserByEmail, findUserById, findUserByPhone, createUser, updateUser, getAllUsers };
