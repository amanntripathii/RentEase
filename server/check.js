require('dotenv').config();
const db = require('./src/config/db');

async function check() {
  try {
    const res = await db.query("SELECT id, status, created_at FROM orders WHERE user_id IN (SELECT id FROM users WHERE email = 'aman.tripathi.cer23@itbhu.ac.in')");
    console.log("ORDERS:", res.rows);
    
    const rRes = await db.query("SELECT id, status FROM rentals WHERE user_id IN (SELECT id FROM users WHERE email = 'aman.tripathi.cer23@itbhu.ac.in')");
    console.log("RENTALS:", rRes.rows);
  } finally {
    process.exit(0);
  }
}

check();
