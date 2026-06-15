require('dotenv').config();
const db = require('./src/config/db');

async function run() {
  try {
    // Check what columns product_images has
    const cols = await db.query(`SELECT column_name FROM information_schema.columns WHERE table_name = 'product_images'`);
    console.log('product_images columns:', cols.rows.map(r => r.column_name));

    const pi = await db.query(`SELECT * FROM product_images ORDER BY created_at DESC`);
    console.log('\nproduct_images rows:');
    for (const r of pi.rows) console.log(JSON.stringify(r));

    // Check current image_url for uploaded products
    const products = await db.query(`SELECT id, name, image_url FROM products WHERE name IN ('Jio sim', 'Google image (Aman)')`);
    console.log('\nCURRENT IMAGE_URL:');
    for (const p of products.rows) console.log(p.name, '|', p.image_url);
  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    process.exit(0);
  }
}
run();
