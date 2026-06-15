require('dotenv').config();
const app = require('./app');
const { pool } = require('./config/db');

const PORT = process.env.PORT || 5000;

async function startServer() {
  let dbConnected = false;
  try {
    // Test DB connection
    await pool.query('SELECT NOW()');
    console.log('✅ Database connection verified');
    dbConnected = true;
  } catch (err) {
    console.error('\n⚠️  WARNING: Database connection failed on startup!');
    console.error(`   Error details: ${err.message}`);
    console.error('   API server will start in DEGRADED mode without database access.');
    console.error('   Please verify PostgreSQL is running and credentials in server/.env are correct.\n');
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 RentEase API running on port ${PORT}`);
    console.log(`   Environment : ${process.env.NODE_ENV || 'development'}`);
    console.log(`   Health check: http://localhost:${PORT}/health`);
    console.log(`   API base    : http://localhost:${PORT}/api`);
    if (dbConnected) {
      console.log('   Status      : ONLINE (Database connected)\n');
    } else {
      console.log('   Status      : DEGRADED (Database offline)\n');
    }
  });
}

startServer();

// Graceful shutdown
process.on('SIGTERM', async () => {
  console.log('SIGTERM received. Closing DB pool...');
  await pool.end();
  process.exit(0);
});
