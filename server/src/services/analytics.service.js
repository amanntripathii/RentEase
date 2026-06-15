const {
  getDashboardKPIs, getTopRentedProducts, getCategoryPerformance,
  getMonthlyRevenueTrend, getRentalStatusBreakdown, getCustomerRetention,
} = require('../db/queries/analytics.queries');

const getDashboard = async (adminId) => {
  const [kpis, topProducts, categories, monthlyTrend, statusBreakdown, retention] = await Promise.all([
    getDashboardKPIs(adminId),
    getTopRentedProducts(adminId, 10),
    getCategoryPerformance(adminId),
    getMonthlyRevenueTrend(adminId, 12),
    getRentalStatusBreakdown(adminId),
    getCustomerRetention(adminId),
  ]);

  return { kpis, topProducts, categories, monthlyTrend, statusBreakdown, retention };
};

module.exports = { getDashboard };
