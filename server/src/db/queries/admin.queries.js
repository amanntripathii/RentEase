const db = require('../../config/db');

const findAdminByEmail = async (email) => {
  const res = await db.query('SELECT * FROM admins WHERE email = $1', [email]);
  return res.rows[0] || null;
};

const findAdminById = async (id) => {
  const res = await db.query('SELECT * FROM admins WHERE id = $1', [id]);
  return res.rows[0] || null;
};

const createAdmin = async ({ name, email, passwordHash }) => {
  const res = await db.query(
    `INSERT INTO admins (name, email, password_hash) VALUES ($1, $2, $3) RETURNING id, name, email`,
    [name, email, passwordHash]
  );
  return res.rows[0];
};

module.exports = { findAdminByEmail, findAdminById, createAdmin };
