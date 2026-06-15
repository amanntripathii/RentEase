require('dotenv').config();
const db = require('./src/config/db');

async function run() {
  try {
    // Restore Google image (Aman) - product cd54d9e6-06aa-494f-bbe1-2169d876d3a0
    const r1 = await db.query(
      "UPDATE products SET image_url = $1 WHERE id = $2 RETURNING name",
      ['http://localhost:5000/uploads/image-1781461922738-850537024.webp', 'cd54d9e6-06aa-494f-bbe1-2169d876d3a0']
    );
    console.log('Restored:', r1.rows[0]?.name);

    // Restore Jio sim - product 355f5985-f34a-4fef-bb12-82498b60bb09 (latest upload)
    const r2 = await db.query(
      "UPDATE products SET image_url = $1 WHERE id = $2 RETURNING name",
      ['http://localhost:5000/uploads/image-1781464840637-882821719.webp', '355f5985-f34a-4fef-bb12-82498b60bb09']
    );
    console.log('Restored:', r2.rows[0]?.name);

    console.log('Done!');
  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    process.exit(0);
  }
}
run();
