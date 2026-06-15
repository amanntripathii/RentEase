require('dotenv').config();
const db = require('./src/config/db');

async function run() {
  try {
    const res = await db.query("SELECT id, name, image_url FROM products WHERE admin_id = (SELECT id FROM admins WHERE email = 'admin@rentease.com' LIMIT 1) ORDER BY name");
    for (const p of res.rows) {
      console.log(`${p.name} | ${p.image_url}`);
    }
  } catch (err) {
    console.error("ERROR:", err.message);
  } finally {
    process.exit(0);
  }
}
run();
