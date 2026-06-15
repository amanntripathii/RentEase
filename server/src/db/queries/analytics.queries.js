const db = require('../../config/db');

const getDashboardKPIs = async (adminId) => {
  const [
    activeRentals, mrr, openMaintenance,
    returnRequests, totalUsers, totalProducts,
  ] = await Promise.all([
    db.query(`SELECT COUNT(DISTINCT r.id) FROM rentals r JOIN products p ON r.product_id = p.id WHERE p.admin_id = $1 AND r.status IN ('active', 'confirmed')`, [adminId]),
    db.query(`SELECT COALESCE(SUM(r.monthly_rent * r.quantity), 0) as mrr FROM rentals r JOIN products p ON r.product_id = p.id WHERE p.admin_id = $1 AND r.status = 'active'`, [adminId]),
    db.query(`SELECT COUNT(DISTINCT mt.id) FROM maintenance_tickets mt JOIN rentals r ON mt.rental_id = r.id JOIN products p ON r.product_id = p.id WHERE p.admin_id = $1 AND mt.status != 'resolved'`, [adminId]),
    db.query(`SELECT COUNT(DISTINCT r.id) FROM rentals r JOIN products p ON r.product_id = p.id WHERE p.admin_id = $1 AND r.status = 'return_requested'`, [adminId]),
    db.query(`SELECT COUNT(DISTINCT r.user_id) FROM rentals r JOIN products p ON r.product_id = p.id WHERE p.admin_id = $1 AND r.status NOT IN ('cancelled')`, [adminId]),
    db.query(`SELECT COUNT(DISTINCT p.id) FROM products p WHERE p.admin_id = $1 AND p.is_active = TRUE`, [adminId]),
  ]);

  const utilizationRes = await db.query(
    `SELECT 
       SUM(quantity_total) as total_stock,
       SUM(quantity_total - quantity_available) as rented_stock
     FROM products WHERE admin_id = $1 AND is_active = TRUE`,
    [adminId]
  );
  const utilization = utilizationRes.rows[0] || { total_stock: 0, rented_stock: 0 };
  const utilizationRate = utilization.total_stock > 0
    ? Math.round((utilization.rented_stock / utilization.total_stock) * 100)
    : 0;

  const avgDuration = await db.query(
    `SELECT ROUND(AVG(r.rental_duration_months + COALESCE(r.extension_months, 0)), 1) as avg_duration
     FROM rentals r JOIN products p ON r.product_id = p.id WHERE p.admin_id = $1 AND r.status NOT IN ('cancelled')`,
    [adminId]
  );

  return {
    activeRentals: parseInt(activeRentals.rows[0].count),
    monthlyRevenue: parseFloat(mrr.rows[0].mrr),
    openMaintenanceTickets: parseInt(openMaintenance.rows[0].count),
    returnRequests: parseInt(returnRequests.rows[0].count),
    totalUsers: parseInt(totalUsers.rows[0].count),
    totalProducts: parseInt(totalProducts.rows[0].count),
    inventoryUtilizationRate: utilizationRate,
    averageRentalDuration: parseFloat(avgDuration.rows[0].avg_duration) || 0,
  };
};

const getTopRentedProducts = async (adminId, limit = 10) => {
  const res = await db.query(
    `SELECT p.id, p.name, p.category, p.subcategory, p.image_url,
            COUNT(r.id) as rental_count,
            SUM(r.monthly_rent * r.quantity) as total_revenue
     FROM rentals r
     JOIN products p ON r.product_id = p.id
     WHERE p.admin_id = $1 AND r.status NOT IN ('cancelled')
     GROUP BY p.id
     ORDER BY rental_count DESC
     LIMIT $2`,
    [adminId, limit]
  );
  return res.rows;
};

const getCategoryPerformance = async (adminId) => {
  const res = await db.query(
    `SELECT p.category, p.subcategory,
            COUNT(r.id) as rental_count,
            SUM(r.monthly_rent * r.quantity) as total_revenue,
            ROUND(AVG(r.rental_duration_months), 1) as avg_duration
     FROM rentals r
     JOIN products p ON r.product_id = p.id
     WHERE p.admin_id = $1 AND r.status NOT IN ('cancelled')
     GROUP BY p.category, p.subcategory
     ORDER BY rental_count DESC`,
    [adminId]
  );
  return res.rows;
};

const getMonthlyRevenueTrend = async (adminId, months = 12) => {
  const res = await db.query(
    `SELECT 
       TO_CHAR(DATE_TRUNC('month', r.created_at), 'Mon YYYY') as month,
       DATE_TRUNC('month', r.created_at) as month_date,
       COUNT(r.id) as new_rentals,
       SUM(r.monthly_rent * r.quantity) as revenue
     FROM rentals r
     JOIN products p ON r.product_id = p.id
     WHERE p.admin_id = $1 AND r.created_at >= NOW() - INTERVAL '${months} months'
       AND r.status NOT IN ('cancelled')
     GROUP BY DATE_TRUNC('month', r.created_at)
     ORDER BY month_date ASC`,
    [adminId]
  );
  return res.rows;
};

const getRentalStatusBreakdown = async (adminId) => {
  const res = await db.query(
    `SELECT r.status, COUNT(*) as count
     FROM rentals r
     JOIN products p ON r.product_id = p.id
     WHERE p.admin_id = $1
     GROUP BY r.status
     ORDER BY count DESC`,
    [adminId]
  );
  return res.rows;
};

const getCustomerRetention = async (adminId) => {
  const res = await db.query(
    `SELECT 
       COUNT(DISTINCT user_id) as total_customers,
       COUNT(DISTINCT CASE WHEN rental_count > 1 THEN user_id END) as repeat_customers
     FROM (
       SELECT r.user_id, COUNT(*) as rental_count
       FROM rentals r
       JOIN products p ON r.product_id = p.id
       WHERE p.admin_id = $1 AND r.status NOT IN ('cancelled')
       GROUP BY r.user_id
     ) sub`,
    [adminId]
  );
  const row = res.rows[0];
  const retentionRate = row.total_customers > 0
    ? Math.round((row.repeat_customers / row.total_customers) * 100)
    : 0;
  return { ...row, retentionRate };
};

module.exports = {
  getDashboardKPIs, getTopRentedProducts, getCategoryPerformance,
  getMonthlyRevenueTrend, getRentalStatusBreakdown, getCustomerRetention,
};
