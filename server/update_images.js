require('dotenv').config();
const db = require('./src/config/db');

// Browser-verified CDN URLs extracted from og:image meta tags on actual Unsplash photo pages
// Photo IDs confirmed by browser navigation:
// Page 1 (Air Purifier - white AC unit under table): photo-1632928274371
// Page 2 (Split AC indoor wall unit): photo-1762341123870
// Page 3 (Ergonomic Office Chair): photo-1688578735427
// Page 4 (Refrigerator home): photo-1748274699808
// Page 5 (Dining table): photo-1547062200
// Page 6 (TV flat screen): photo-1567690187548
// Page 7 (Microwave oven): photo-1585659722983
// Page 8 (Front load Washing machine): photo-1626806787461
// Page 9 (Recliner chair): photo-1692460830435
// Page 10 (Water purifier/dispenser): photo-1589986005992

const fixes = [
  // AIR PURIFIER - verified: white cylindrical unit (from Unsplash photo page)
  { name: 'Air Purifier with HEPA Filter',   url: 'https://images.unsplash.com/photo-1632928274371-878938e4d825?w=800&auto=format&fit=crop' },

  // ACs - verified: wall-mounted indoor split AC
  { name: '1.5 Ton 5-Star Inverter AC',      url: 'https://images.unsplash.com/photo-1762341123870-d706f257a12e?w=800&auto=format&fit=crop' },
  { name: '1 Ton 3-Star Window AC',          url: 'https://images.unsplash.com/photo-1762341123870-d706f257a12e?w=800&auto=format&fit=crop' },
  { name: '2 Ton Cassette AC',               url: 'https://images.unsplash.com/photo-1762341123870-d706f257a12e?w=800&auto=format&fit=crop' },

  // OFFICE CHAIR - verified ergonomic chair
  { name: 'Ergonomic Office Chair',          url: 'https://images.unsplash.com/photo-1688578735427-994ecdea3ea4?w=800&auto=format&fit=crop' },
  { name: 'Study Chair (Ergonomic)',         url: 'https://images.unsplash.com/photo-1688578735427-994ecdea3ea4?w=800&auto=format&fit=crop' },

  // REFRIGERATOR - verified home fridge
  { name: 'Double Door 340L Refrigerator',   url: 'https://images.unsplash.com/photo-1748274699808-50964cebce9c?w=800&auto=format&fit=crop' },
  { name: 'Single Door 190L Refrigerator',   url: 'https://images.unsplash.com/photo-1748274699808-50964cebce9c?w=800&auto=format&fit=crop' },
  { name: 'Side-by-Side 600L Refrigerator',  url: 'https://images.unsplash.com/photo-1584568694244-14fbdf83bd30?w=800&auto=format&fit=crop' },

  // DINING TABLE - verified wooden dining set
  { name: 'Extendable Dining Table',         url: 'https://images.unsplash.com/photo-1547062200-f195b1c77e30?w=800&auto=format&fit=crop' },

  // TV - verified flat screen TV
  { name: '32-inch HD LED TV',               url: 'https://images.unsplash.com/photo-1567690187548-f07b1d7bf5a9?w=800&auto=format&fit=crop' },
  { name: '43-inch Full HD Smart TV',        url: 'https://images.unsplash.com/photo-1567690187548-f07b1d7bf5a9?w=800&auto=format&fit=crop' },
  { name: '55-inch 4K Smart TV',             url: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?w=800&auto=format&fit=crop' },

  // MICROWAVE - verified microwave oven
  { name: 'Convection Microwave 28L',        url: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800&auto=format&fit=crop' },
  { name: 'Solo Microwave 20L',              url: 'https://images.unsplash.com/photo-1585659722983-3a675dabf23d?w=800&auto=format&fit=crop' },

  // WASHING MACHINE - verified front-load washer
  { name: 'Front Load Washing Machine 7kg',  url: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800&auto=format&fit=crop' },
  { name: 'Top Load Washing Machine 6.5kg',  url: 'https://images.unsplash.com/photo-1626806787461-102c1bfaaea1?w=800&auto=format&fit=crop' },

  // RECLINER - verified recliner chair
  { name: 'Recliner Sofa Chair',             url: 'https://images.unsplash.com/photo-1692460830435-c326502f2574?w=800&auto=format&fit=crop' },

  // WATER PURIFIER - verified water dispenser/purifier
  { name: 'Water Purifier RO+UV',            url: 'https://images.unsplash.com/photo-1589986005992-68bc7aa343c2?w=800&auto=format&fit=crop' },

  // Keep working ones unchanged (these were already correct):
  { name: '3-Seater L-Shape Sofa',           url: 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=800&auto=format&fit=crop' },
  { name: 'Compact 2-Seater Sofa',           url: 'https://images.unsplash.com/photo-1512212621149-107ffe572d2f?w=800&auto=format&fit=crop' },
  { name: 'King Size Platform Bed',          url: 'https://images.unsplash.com/photo-1560184897-502a475f7a0d?w=800&auto=format&fit=crop' },
  { name: 'Sleek Queen Bed Frame',           url: 'https://images.unsplash.com/photo-1560184897-502a475f7a0d?w=800&auto=format&fit=crop' },
  { name: 'Single Study Bed with Storage',   url: 'https://images.unsplash.com/photo-1505693314120-0d443867891c?w=800&auto=format&fit=crop' },
  { name: 'Accent Arm Chair',                url: 'https://images.unsplash.com/photo-1567538096630-e0c55bd6374c?w=800&auto=format&fit=crop' },
  { name: '3-Door Sliding Wardrobe',         url: 'https://images.unsplash.com/photo-1595526114035-0d45ed16cfbf?w=800&auto=format&fit=crop' },
  { name: 'Compact 2-Door Wardrobe',         url: 'https://images.unsplash.com/photo-1558769132-cb1aea458c5e?w=800&auto=format&fit=crop' },
  { name: 'Bookshelf with Cabinet',          url: 'https://images.unsplash.com/photo-1594620302200-9a762244a156?w=800&auto=format&fit=crop' },
  { name: 'Work From Home Desk',             url: 'https://images.unsplash.com/photo-1518455027359-f3f8164ba6bd?w=800&auto=format&fit=crop' },
  { name: 'Coffee Table Set',                url: 'https://images.unsplash.com/photo-1533090481720-856c6e3c1fdc?w=800&auto=format&fit=crop' },
];

const skipNames = ['Jio sim', 'Google image (Aman)'];

async function run() {
  try {
    const adminRes = await db.query("SELECT id FROM admins WHERE email = 'admin@rentease.com' LIMIT 1");
    const adminId = adminRes.rows[0]?.id;
    if (!adminId) { console.error('admin@rentease.com not found'); return; }

    const done = new Set();
    for (const { name, url } of fixes) {
      if (skipNames.includes(name) || done.has(name)) continue;
      done.add(name);
      const res = await db.query(
        "UPDATE products SET image_url = $1 WHERE admin_id = $2 AND name = $3 RETURNING id",
        [url, adminId, name]
      );
      console.log(res.rows.length > 0 ? `✅ ${name}` : `⚠️  NOT FOUND: ${name}`);
    }
    console.log('\nDone!');
  } catch (err) {
    console.error('ERROR:', err.message);
  } finally {
    process.exit(0);
  }
}
run();
