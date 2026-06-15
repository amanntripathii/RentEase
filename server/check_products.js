require('dotenv').config();
const db = require('./src/config/db');
const fs = require('fs');

async function check() {
  try {
    const res = await db.query("SELECT id, name, category, subcategory FROM products WHERE admin_id = (SELECT id FROM admins ORDER BY created_at ASC LIMIT 1)");
    fs.writeFileSync('products.json', JSON.stringify(res.rows, null, 2));
  } catch (err) {
    console.error("ERROR:", err);
  } finally {
    process.exit(0);
  }
}

check();
