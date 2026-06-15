require('dotenv').config();
const { pool } = require('./src/config/db');

async function run() {
  try {
    await pool.query('ALTER TABLE products ADD COLUMN IF NOT EXISTS admin_id UUID REFERENCES admins(id)');
    const res = await pool.query('SELECT id FROM admins ORDER BY created_at ASC LIMIT 1');
    if (res.rows.length > 0) {
      await pool.query('UPDATE products SET admin_id = $1 WHERE admin_id IS NULL', [res.rows[0].id]);
    }
    console.log('Success');
  } catch(e) {
    console.error(e);
  } finally {
    pool.end();
  }
}
run();
