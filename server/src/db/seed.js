require('dotenv').config();
const bcrypt = require('bcryptjs');
const { pool } = require('../config/db');
const fs = require('fs');
const path = require('path');

// ─── Seed Data ────────────────────────────────────────────────────────────────

const ADMIN = {
  name: 'RentEase Admin',
  email: 'admin@rentease.com',
  password: 'Admin@123',
};

const USERS = [
  { name: 'Arjun Sharma', email: 'arjun@example.com', phone: '9876543210' },
  { name: 'Priya Patel', email: 'priya@example.com', phone: '9876543211' },
  { name: 'Rahul Verma', email: 'rahul@example.com', phone: '9876543212' },
  { name: 'Sneha Reddy', email: 'sneha@example.com', phone: '9876543213' },
  { name: 'Karan Singh', email: 'karan@example.com', phone: '9876543214' },
  { name: 'Nisha Gupta', email: 'nisha@example.com', phone: '9876543215' },
  { name: 'Amit Joshi', email: 'amit@example.com', phone: '9876543216' },
  { name: 'Ritu Agarwal', email: 'ritu@example.com', phone: '9876543217' },
  { name: 'Vikram Nair', email: 'vikram@example.com', phone: '9876543218' },
  { name: 'Deepa Iyer', email: 'deepa@example.com', phone: '9876543219' },
];

const PRODUCTS = [
  // FURNITURE - Beds
  {
    name: 'Sleek Queen Bed Frame', description: 'Sturdy engineered wood queen bed with headboard, perfect for master bedrooms. Easy assembly included.', category: 'furniture', subcategory: 'beds', brand: 'WoodCraft', monthly_rent: 1200, security_deposit: 3600, quantity_total: 8, quantity_available: 6, image_url: 'https://images.unsplash.com/photo-1631049307264-da0ec9d70304?w=600', dimensions: '200cm x 160cm x 100cm', condition: 'excellent',
  },
  {
    name: 'King Size Platform Bed', description: 'Minimalist king-size platform bed in walnut finish. Low-profile design for modern aesthetics.', category: 'furniture', subcategory: 'beds', brand: 'Nordic Living', monthly_rent: 1800, security_deposit: 5400, quantity_total: 5, quantity_available: 3, image_url: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?w=600', dimensions: '210cm x 180cm x 90cm', condition: 'new',
  },
  {
    name: 'Single Study Bed with Storage', description: 'Space-saving single bed with 4 pull-out storage drawers. Ideal for students and small rooms.', category: 'furniture', subcategory: 'beds', brand: 'SpaceSaver', monthly_rent: 750, security_deposit: 2250, quantity_total: 10, quantity_available: 7, image_url: 'https://images.unsplash.com/photo-1522771739844-6a9f6d5f14af?w=600', dimensions: '200cm x 90cm x 85cm', condition: 'good',
  },
  // FURNITURE - Sofas
  {
    name: '3-Seater L-Shape Sofa', description: 'Premium fabric L-shape sectional sofa in slate grey. 5-star comfort rating with high-density foam.', category: 'furniture', subcategory: 'sofas', brand: 'ComfortZone', monthly_rent: 1500, security_deposit: 4500, quantity_total: 6, quantity_available: 4, image_url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=600', dimensions: '260cm x 160cm x 85cm', condition: 'excellent',
  },
  {
    name: 'Compact 2-Seater Sofa', description: 'Cozy 2-seater loveseat perfect for studio apartments. Available in beige and charcoal.', category: 'furniture', subcategory: 'sofas', brand: 'UrbanNest', monthly_rent: 900, security_deposit: 2700, quantity_total: 8, quantity_available: 5, image_url: 'https://images.unsplash.com/photo-1493663284031-b7e3aefcae8e?w=600', dimensions: '160cm x 85cm x 80cm', condition: 'good',
  },
  {
    name: 'Recliner Sofa Chair', description: 'Manual recliner armchair with plush cushioning. Perfect for relaxing evenings.', category: 'furniture', subcategory: 'sofas', brand: 'LazyBoy India', monthly_rent: 700, security_deposit: 2100, quantity_total: 12, quantity_available: 9, image_url: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600', dimensions: '95cm x 90cm x 105cm', condition: 'good',
  },
  // FURNITURE - Tables
  {
    name: 'Extendable Dining Table', description: '6-seater dining table that extends to 8-seater. Solid mango wood construction.', category: 'furniture', subcategory: 'tables', brand: 'TableCraft', monthly_rent: 1100, security_deposit: 3300, quantity_total: 5, quantity_available: 3, image_url: 'https://images.unsplash.com/photo-1617806118233-18e1de247200?w=600', dimensions: '180cm x 90cm x 76cm', condition: 'excellent',
  },
  {
    name: 'Work From Home Desk', description: 'Spacious L-shaped office desk with cable management. Built-in shelves for monitor and books.', category: 'furniture', subcategory: 'tables', brand: 'WorkPro', monthly_rent: 850, security_deposit: 2550, quantity_total: 10, quantity_available: 7, image_url: 'https://images.unsplash.com/photo-1593642632559-0c6d3fc62b89?w=600', dimensions: '150cm x 60cm x 75cm', condition: 'new',
  },
  {
    name: 'Coffee Table Set', description: 'Nested coffee table set with tempered glass top and wooden legs. Elegant living room accent.', category: 'furniture', subcategory: 'tables', brand: 'Nordic Living', monthly_rent: 450, security_deposit: 1350, quantity_total: 15, quantity_available: 11, image_url: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=600', dimensions: '120cm x 60cm x 45cm', condition: 'excellent',
  },
  // FURNITURE - Chairs
  {
    name: 'Ergonomic Office Chair', description: 'Mesh back ergonomic chair with lumbar support, adjustable armrests and height. 8-hour comfort.', category: 'furniture', subcategory: 'chairs', brand: 'ErgoMax', monthly_rent: 600, security_deposit: 1800, quantity_total: 20, quantity_available: 14, image_url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=600', dimensions: '65cm x 65cm x 120cm', condition: 'excellent',
  },
  {
    name: 'Accent Arm Chair', description: 'Velvet upholstered accent chair in emerald green. Gold metal legs for a luxe finish.', category: 'furniture', subcategory: 'chairs', brand: 'DecorHome', monthly_rent: 400, security_deposit: 1200, quantity_total: 10, quantity_available: 8, image_url: 'https://images.unsplash.com/photo-1592078615290-033ee584e267?w=600', dimensions: '70cm x 75cm x 85cm', condition: 'new',
  },
  // FURNITURE - Wardrobes
  {
    name: '3-Door Sliding Wardrobe', description: 'Full-height sliding wardrobe with mirror, 2 hanging rails and 5 shelves. Anti-dust sealed.', category: 'furniture', subcategory: 'wardrobes', brand: 'StoreMate', monthly_rent: 1400, security_deposit: 4200, quantity_total: 6, quantity_available: 4, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', dimensions: '210cm x 60cm x 220cm', condition: 'excellent',
  },
  {
    name: 'Compact 2-Door Wardrobe', description: '2-door swing wardrobe with internal mirror, shoe rack and drawer unit. Perfect for 1BHK.', category: 'furniture', subcategory: 'wardrobes', brand: 'SpaceSaver', monthly_rent: 900, security_deposit: 2700, quantity_total: 10, quantity_available: 7, image_url: 'https://images.unsplash.com/photo-1551298370-9d3d53740c72?w=600', dimensions: '120cm x 55cm x 200cm', condition: 'good',
  },
  // APPLIANCES - Refrigerators
  {
    name: 'Double Door 340L Refrigerator', description: 'Frost-free double door refrigerator with inverter compressor. 5-star energy rating. Includes stabilizer.', category: 'appliances', subcategory: 'refrigerators', brand: 'Samsung', monthly_rent: 1200, security_deposit: 3600, quantity_total: 8, quantity_available: 5, image_url: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=600', dimensions: '178cm x 70cm x 72cm', condition: 'excellent',
  },
  {
    name: 'Single Door 190L Refrigerator', description: 'Direct cool single door fridge. Ideal for bachelors and couples. Energy-efficient with large vegetable drawer.', category: 'appliances', subcategory: 'refrigerators', brand: 'LG', monthly_rent: 650, security_deposit: 1950, quantity_total: 12, quantity_available: 9, image_url: 'https://images.unsplash.com/photo-1571175443880-49e1d25b2bc5?w=600', dimensions: '130cm x 55cm x 60cm', condition: 'good',
  },
  {
    name: 'Side-by-Side 600L Refrigerator', description: 'Premium side-by-side refrigerator with ice dispenser and digital inverter. Perfect for families.', category: 'appliances', subcategory: 'refrigerators', brand: 'Whirlpool', monthly_rent: 2200, security_deposit: 6600, quantity_total: 4, quantity_available: 2, image_url: 'https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=600', dimensions: '180cm x 91cm x 73cm', condition: 'new',
  },
  // APPLIANCES - Washing Machines
  {
    name: 'Front Load Washing Machine 7kg', description: 'Fully automatic front-load washing machine with 15 wash programs and steam wash feature.', category: 'appliances', subcategory: 'washing_machines', brand: 'IFB', monthly_rent: 1100, security_deposit: 3300, quantity_total: 10, quantity_available: 7, image_url: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=600', dimensions: '85cm x 60cm x 55cm', condition: 'excellent',
  },
  {
    name: 'Top Load Washing Machine 6.5kg', description: 'Semi-automatic top-load with 3D wash technology. Large capacity drum and quick wash mode.', category: 'appliances', subcategory: 'washing_machines', brand: 'Whirlpool', monthly_rent: 700, security_deposit: 2100, quantity_total: 15, quantity_available: 10, image_url: 'https://images.unsplash.com/photo-1517677208171-0bc6725a3e60?w=600', dimensions: '92cm x 55cm x 52cm', condition: 'good',
  },
  // APPLIANCES - TVs
  {
    name: '55-inch 4K Smart TV', description: 'Ultra HD 4K OLED smart TV with Dolby Vision, HDR10+. Netflix, Prime Video, and YouTube preloaded.', category: 'appliances', subcategory: 'tvs', brand: 'Sony', monthly_rent: 1800, security_deposit: 5400, quantity_total: 6, quantity_available: 4, image_url: 'https://images.unsplash.com/photo-1593305841991-05c297ba4575?w=600', dimensions: '124cm x 78cm x 8cm', condition: 'excellent',
  },
  {
    name: '43-inch Full HD Smart TV', description: 'Full HD Android smart TV with built-in Chromecast and Alexa voice control. 20W stereo speakers.', category: 'appliances', subcategory: 'tvs', brand: 'Mi', monthly_rent: 950, security_deposit: 2850, quantity_total: 10, quantity_available: 7, image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600', dimensions: '97cm x 63cm x 8cm', condition: 'good',
  },
  {
    name: '32-inch HD LED TV', description: 'Compact HD LED TV perfect for bedroom or studio apartment. Built-in WiFi with streaming support.', category: 'appliances', subcategory: 'tvs', brand: 'Vu', monthly_rent: 600, security_deposit: 1800, quantity_total: 12, quantity_available: 9, image_url: 'https://images.unsplash.com/photo-1461151304267-38535e780c79?w=600', dimensions: '73cm x 48cm x 7cm', condition: 'good',
  },
  // APPLIANCES - Microwaves
  {
    name: 'Convection Microwave 28L', description: '28L convection microwave with 900W power, 10 auto-cook menus, and crisp function. Stainless interior.', category: 'appliances', subcategory: 'microwaves', brand: 'LG', monthly_rent: 500, security_deposit: 1500, quantity_total: 15, quantity_available: 11, image_url: 'https://images.unsplash.com/photo-1574269909862-7e1d70bb8078?w=600', dimensions: '52cm x 31cm x 45cm', condition: 'excellent',
  },
  {
    name: 'Solo Microwave 20L', description: 'Solo microwave for basic reheating and defrosting. 700W power with 5 power levels. Compact design.', category: 'appliances', subcategory: 'microwaves', brand: 'Samsung', monthly_rent: 300, security_deposit: 900, quantity_total: 20, quantity_available: 16, image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600', dimensions: '44cm x 26cm x 35cm', condition: 'good',
  },
  // APPLIANCES - Air Conditioners
  {
    name: '1.5 Ton 5-Star Inverter AC', description: '5-star rated inverter split AC with dual inverter compressor. Auto-clean, Wi-Fi enabled, PM 2.5 filter.', category: 'appliances', subcategory: 'air_conditioners', brand: 'Daikin', monthly_rent: 2000, security_deposit: 6000, quantity_total: 8, quantity_available: 5, image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600', dimensions: '100cm x 29cm x 35cm', condition: 'new',
  },
  {
    name: '1 Ton 3-Star Window AC', description: 'Energy efficient 1-ton window AC with turbo cool, dehumidifier mode and self-diagnosis function.', category: 'appliances', subcategory: 'air_conditioners', brand: 'Voltas', monthly_rent: 1200, security_deposit: 3600, quantity_total: 10, quantity_available: 7, image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600', dimensions: '69cm x 56cm x 41cm', condition: 'good',
  },
  {
    name: '2 Ton Cassette AC', description: 'Commercial-grade 2-ton cassette AC for large rooms. 360° airflow with 4-way swing. Includes installation.', category: 'appliances', subcategory: 'air_conditioners', brand: 'Mitsubishi', monthly_rent: 3200, security_deposit: 9600, quantity_total: 4, quantity_available: 2, image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600', dimensions: '84cm x 84cm x 25cm', condition: 'excellent',
  },
  // Additional products
  {
    name: 'Bookshelf with Cabinet', description: '5-tier open bookshelf with 2-door closed cabinet base. Holds up to 200 books. Anti-tip wall strap included.', category: 'furniture', subcategory: 'wardrobes', brand: 'WoodCraft', monthly_rent: 450, security_deposit: 1350, quantity_total: 12, quantity_available: 9, image_url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=600', dimensions: '80cm x 35cm x 180cm', condition: 'good',
  },
  {
    name: 'Study Chair (Ergonomic)', description: 'Student study chair with mesh back, adjustable height and armrests. Perfect for 8-hour study sessions.', category: 'furniture', subcategory: 'chairs', brand: 'ErgoMax', monthly_rent: 400, security_deposit: 1200, quantity_total: 25, quantity_available: 18, image_url: 'https://images.unsplash.com/photo-1580480055273-228ff5388ef8?w=600', dimensions: '60cm x 60cm x 110cm', condition: 'good',
  },
  {
    name: 'Air Purifier with HEPA Filter', description: 'Smart air purifier for 400 sqft rooms. True HEPA filter removes 99.97% of pollutants. PM2.5 sensor.', category: 'appliances', subcategory: 'microwaves', brand: 'Dyson', monthly_rent: 800, security_deposit: 2400, quantity_total: 10, quantity_available: 7, image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600', dimensions: '22cm x 22cm x 70cm', condition: 'new',
  },
  {
    name: 'Water Purifier RO+UV', description: 'Wall-mount RO+UV water purifier with 8-stage purification. 10L storage tank. Auto flush and filter alerts.', category: 'appliances', subcategory: 'microwaves', brand: 'Kent', monthly_rent: 400, security_deposit: 1200, quantity_total: 15, quantity_available: 11, image_url: 'https://images.unsplash.com/photo-1585771724684-38269d6639fd?w=600', dimensions: '38cm x 27cm x 55cm', condition: 'excellent',
  },
];

// ─── Seed Functions ───────────────────────────────────────────────────────────

async function seedAdmin(client) {
  const hash = await bcrypt.hash(ADMIN.password, 12);
  const res = await client.query(
    `INSERT INTO admins (name, email, password_hash) 
     VALUES ($1, $2, $3) 
     ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
     RETURNING id`,
    [ADMIN.name, ADMIN.email, hash]
  );
  console.log('  ✅ Admin seeded');
  return res.rows[0].id;
}

async function seedUsers(client) {
  const password = await bcrypt.hash('User@123', 12);
  const userIds = [];
  for (const user of USERS) {
    const res = await client.query(
      `INSERT INTO users (name, email, password_hash, phone)
       VALUES ($1, $2, $3, $4)
       ON CONFLICT (email) DO UPDATE SET name = EXCLUDED.name
       RETURNING id`,
      [user.name, user.email, password, user.phone]
    );
    userIds.push(res.rows[0].id);
  }
  console.log(`  ✅ ${USERS.length} users seeded`);
  return userIds;
}

async function seedProducts(client, adminId) {
  const productIds = [];
  for (const p of PRODUCTS) {
    const res = await client.query(
      `INSERT INTO products (name, description, category, subcategory, brand, monthly_rent, security_deposit,
         quantity_total, quantity_available, image_url, dimensions, condition, admin_id)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
       ON CONFLICT DO NOTHING
       RETURNING id`,
      [p.name, p.description, p.category, p.subcategory, p.brand, p.monthly_rent,
       p.security_deposit, p.quantity_total, p.quantity_available, p.image_url, p.dimensions, p.condition, adminId]
    );
    if (res.rows[0]) productIds.push(res.rows[0].id);
  }
  console.log(`  ✅ ${productIds.length} products seeded`);
  return productIds;
}

async function seedSampleRentals(client, userIds, productIds) {
  if (productIds.length < 3 || userIds.length < 2) return;

  const cities = ['Bangalore', 'Mumbai', 'Delhi', 'Hyderabad', 'Chennai'];
  const states = ['Karnataka', 'Maharashtra', 'Delhi', 'Telangana', 'Tamil Nadu'];

  // Create sample orders + rentals for first 3 users
  const productIndices = [13, 18, 0]; // 13 = Refrigerator, 18 = TV, 0 = Bed Frame
  for (let i = 0; i < Math.min(3, userIds.length); i++) {
    const userId = userIds[i];
    const productId = productIds[productIndices[i]];

    // Address
    const addrRes = await client.query(
      `INSERT INTO addresses (user_id, line1, city, state, pincode, phone, is_default)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE) RETURNING id`,
      [userId, `${100 + i} Sample Street, Sector ${i + 1}`, cities[i], states[i], `56000${i}`, `98765432${i}0`]
    );
    const addressId = addrRes.rows[0].id;

    const deliveryAddress = {
      line1: `${100 + i} Sample Street, Sector ${i + 1}`,
      city: cities[i], state: states[i], pincode: `56000${i}`, phone: `98765432${i}0`
    };

    // Order
    const orderRes = await client.query(
      `INSERT INTO orders (user_id, address_id, delivery_address, total_rent, total_deposit, grand_total, status, delivery_date, payment_status)
       VALUES ($1,$2,$3,$4,$5,$6,'confirmed', NOW() + INTERVAL '2 days', 'paid') RETURNING id`,
      [userId, addressId, JSON.stringify(deliveryAddress), 1200, 3600, 4800]
    );
    const orderId = orderRes.rows[0].id;

    // Order item
    const oiRes = await client.query(
      `INSERT INTO order_items (order_id, product_id, quantity, monthly_rent, security_deposit, rental_duration_months)
       VALUES ($1,$2,1,1200,3600,6) RETURNING id`,
      [orderId, productId]
    );
    const orderItemId = oiRes.rows[0].id;

    // Rental
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - 30 * i);
    const endDate = new Date(startDate);
    endDate.setMonth(endDate.getMonth() + 6);

    await client.query(
      `INSERT INTO rentals (order_item_id, user_id, product_id, quantity, monthly_rent, security_deposit,
         rental_duration_months, status, start_date, end_date)
       VALUES ($1,$2,$3,1,1200,3600,6,'active',$4,$5)`,
      [orderItemId, userId, productId, startDate.toISOString().split('T')[0], endDate.toISOString().split('T')[0]]
    );

    // Reduce inventory
    await client.query(
      `UPDATE products SET quantity_available = quantity_available - 1 WHERE id = $1 AND quantity_available > 0`,
      [productId]
    );
  }

  // Add sample maintenance tickets
  const fridgeRental = await client.query(
    `SELECT r.id FROM rentals r 
     JOIN products p ON r.product_id = p.id 
     WHERE p.category = 'appliances' AND p.subcategory = 'refrigerators' 
     LIMIT 1`
  );
  const tvRental = await client.query(
    `SELECT r.id FROM rentals r 
     JOIN products p ON r.product_id = p.id 
     WHERE p.category = 'appliances' AND p.subcategory = 'tvs' 
     LIMIT 1`
  );

  if (fridgeRental.rows.length > 0 && tvRental.rows.length > 0) {
    await client.query(
      `INSERT INTO maintenance_tickets (user_id, rental_id, title, description, status)
       VALUES ($1,$2,'Refrigerator not cooling properly','The refrigerator temperature is not maintaining. Food is spoiling faster than usual.','open')`,
      [userIds[0], fridgeRental.rows[0].id]
    );
    await client.query(
      `INSERT INTO maintenance_tickets (user_id, rental_id, title, description, status, admin_response, resolved_at)
       VALUES ($1,$2,'TV remote not working','The remote control stopped working after 2 days.','resolved','We have dispatched a replacement remote. Will arrive within 24 hours.', NOW())`,
      [userIds[1 % userIds.length], tvRental.rows[0].id]
    );
  }

  console.log('  ✅ Sample rentals and maintenance tickets seeded');
}

// ─── Main ─────────────────────────────────────────────────────────────────────

async function seed() {
  // Run migrations first
  const { pool: dbPool } = require('../config/db');
  const migrationSQL = require('fs').readFileSync(
    require('path').join(__dirname, 'migrations', '001_init.sql'), 'utf8'
  );

  const client = await pool.connect();
  try {
    console.log('\n🌱 Starting seed...\n');
    await client.query('BEGIN');

    // Drop existing tables to ensure a clean re-seed
    await client.query(`
      DROP TABLE IF EXISTS damage_reports CASCADE;
      DROP TABLE IF EXISTS maintenance_tickets CASCADE;
      DROP TABLE IF EXISTS rentals CASCADE;
      DROP TABLE IF EXISTS order_items CASCADE;
      DROP TABLE IF EXISTS orders CASCADE;
      DROP TABLE IF EXISTS cart_items CASCADE;
      DROP TABLE IF EXISTS addresses CASCADE;
      DROP TABLE IF EXISTS product_images CASCADE;
      DROP TABLE IF EXISTS products CASCADE;
      DROP TABLE IF EXISTS admins CASCADE;
      DROP TABLE IF EXISTS users CASCADE;
    `);

    // Run migration to ensure schema exists
    await client.query(migrationSQL);

    const adminId = await seedAdmin(client);
    const userIds = await seedUsers(client);
    const productIds = await seedProducts(client, adminId);
    await seedSampleRentals(client, userIds, productIds);

    await client.query('COMMIT');
    console.log('\n✅ Seed completed successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin credentials:');
    console.log('  Email   : admin@rentease.com');
    console.log('  Password: Admin@123');
    console.log('\nUser credentials (all 10 users):');
    console.log('  Password: User@123');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('❌ Seed failed:', err.message);
    console.error(err.stack);
    throw err;
  } finally {
    client.release();
    await pool.end();
  }
}

seed().catch(() => process.exit(1));
