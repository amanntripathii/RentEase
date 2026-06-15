const db = require('../../config/db');

/**
 * Get products with filtering, sorting, pagination
 */
const getProducts = async ({
  category, subcategory, brand, search,
  minRent, maxRent, available, admin_id,
  sortBy = 'created_at', sortOrder = 'DESC',
  limit = 12, offset = 0,
}) => {
  const conditions = ['p.is_active = TRUE'];
  const values = [];
  let idx = 1;

  if (category) { conditions.push(`p.category = $${idx++}`); values.push(category); }
  if (subcategory) { conditions.push(`p.subcategory = $${idx++}`); values.push(subcategory); }
  if (brand) { conditions.push(`p.brand ILIKE $${idx++}`); values.push(`%${brand}%`); }
  if (admin_id) { conditions.push(`p.admin_id = $${idx++}`); values.push(admin_id); }
  if (search) {
    conditions.push(`(p.name ILIKE $${idx} OR p.description ILIKE $${idx} OR p.brand ILIKE $${idx})`);
    values.push(`%${search}%`); idx++;
  }
  if (minRent) { conditions.push(`p.monthly_rent >= $${idx++}`); values.push(minRent); }
  if (maxRent) { conditions.push(`p.monthly_rent <= $${idx++}`); values.push(maxRent); }
  if (available === 'true') { conditions.push(`p.quantity_available > 0`); }

  const allowedSort = ['monthly_rent', 'created_at', 'name', 'security_deposit'];
  const safeSort = allowedSort.includes(sortBy) ? sortBy : 'created_at';
  const safeOrder = sortOrder.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';

  const whereClause = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';

  const dataQuery = `
    SELECT p.*, 
           ARRAY_AGG(pi.url) FILTER (WHERE pi.url IS NOT NULL) as additional_images
    FROM products p
    LEFT JOIN product_images pi ON pi.product_id = p.id
    ${whereClause}
    GROUP BY p.id
    ORDER BY p.${safeSort} ${safeOrder}
    LIMIT $${idx++} OFFSET $${idx++}
  `;
  values.push(limit, offset);

  const countQuery = `SELECT COUNT(*) FROM products p ${whereClause}`;
  const countValues = values.slice(0, -2);

  const [dataRes, countRes] = await Promise.all([
    db.query(dataQuery, values),
    db.query(countQuery, countValues),
  ]);

  return { products: dataRes.rows, total: parseInt(countRes.rows[0].count) };
};

const getProductById = async (id) => {
  const res = await db.query(
    `SELECT p.*, 
            COALESCE(ARRAY_AGG(pi.url) FILTER (WHERE pi.url IS NOT NULL), '{}') as additional_images
     FROM products p
     LEFT JOIN product_images pi ON pi.product_id = p.id
     WHERE p.id = $1 AND p.is_active = TRUE
     GROUP BY p.id`,
    [id]
  );
  return res.rows[0] || null;
};

const createProduct = async (data) => {
  const {
    name, description, category, subcategory, brand,
    monthly_rent, security_deposit, quantity_total,
    quantity_available, image_url, dimensions, condition, admin_id,
  } = data;
  const res = await db.query(
    `INSERT INTO products (name, description, category, subcategory, brand, monthly_rent, security_deposit,
       quantity_total, quantity_available, image_url, dimensions, condition, admin_id)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
     RETURNING *`,
    [name, description, category, subcategory, brand, monthly_rent, security_deposit,
     quantity_total, quantity_available || quantity_total, image_url, dimensions, condition, admin_id]
  );
  return res.rows[0];
};

const updateProduct = async (id, data) => {
  const fields = [];
  const values = [];
  let idx = 1;

  const allowed = ['name', 'description', 'category', 'subcategory', 'brand', 'monthly_rent',
    'security_deposit', 'quantity_total', 'quantity_available', 'image_url', 'dimensions', 'condition', 'is_active'];

  for (const key of allowed) {
    if (data[key] !== undefined) {
      fields.push(`${key} = $${idx++}`);
      values.push(data[key]);
    }
  }

  if (!fields.length) return null;
  values.push(id);

  const res = await db.query(
    `UPDATE products SET ${fields.join(', ')} WHERE id = $${idx} RETURNING *`,
    values
  );
  return res.rows[0];
};

const deleteProduct = async (id) => {
  const res = await db.query(
    `UPDATE products SET is_active = FALSE WHERE id = $1 RETURNING id`,
    [id]
  );
  return res.rows[0];
};

const addProductImage = async (productId, url, publicId) => {
  await db.query(
    `INSERT INTO product_images (product_id, url, public_id) VALUES ($1, $2, $3)`,
    [productId, url, publicId]
  );
};

const getDistinctBrands = async () => {
  const res = await db.query(`SELECT DISTINCT brand FROM products WHERE is_active = TRUE AND brand IS NOT NULL ORDER BY brand`);
  return res.rows.map((r) => r.brand);
};

module.exports = { getProducts, getProductById, createProduct, updateProduct, deleteProduct, addProductImage, getDistinctBrands };
