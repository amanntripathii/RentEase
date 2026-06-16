import { useEffect, useState } from 'react';
import { analyticsService } from '../../services/index';
import DashboardCard from '../../components/dashboard/DashboardCard';
import { RevenueLineChart, CategoryBarChart, RentalStatusPieChart, TopProductsBarChart } from '../../components/charts/Charts';
import { formatCurrency } from '../../utils/formatters';
import { PageLoader, ErrorState } from '../../components/common/StateComponents';
import {
  CubeIcon, CurrencyRupeeIcon, WrenchScrewdriverIcon, ArrowPathIcon,
  UsersIcon, ChartBarIcon, ClockIcon, ShieldCheckIcon,
} from '@heroicons/react/24/outline';

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    document.title = 'Admin Dashboard — RentEase';
    analyticsService.getDashboard()
      .then((res) => setData(res.data.data))
      .catch((err) => setError(err?.response?.data?.message || 'Failed to load analytics'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;
  if (error) return <div className="page-container"><ErrorState message={error} /></div>;

  const { kpis, topProducts, categories, monthlyTrend, statusBreakdown, retention } = data;

  return (
    <div className="page-container">
      <div className="mb-8">
        <h1 className="section-header text-3xl flex items-center gap-3">
          <ShieldCheckIcon className="w-8 h-8 text-accent-400" />
          Admin Dashboard
        </h1>
        <p className="text-dark-500 mt-1 text-sm">Real-time platform analytics and KPIs</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <DashboardCard icon={CubeIcon} label="Active Rentals" value={kpis.activeRentals} color="primary" />
        <DashboardCard icon={CurrencyRupeeIcon} label="Monthly Revenue" value={formatCurrency(kpis.monthlyRevenue)} color="accent" />
        <DashboardCard icon={ChartBarIcon} label="Inventory Utilization" value={`${kpis.inventoryUtilizationRate}%`} color="success" />
        <DashboardCard icon={WrenchScrewdriverIcon} label="Open Tickets" value={kpis.openMaintenanceTickets} color="warning" />
        <DashboardCard icon={ArrowPathIcon} label="Return Requests" value={kpis.returnRequests} color="danger" />
        <DashboardCard icon={UsersIcon} label="Total Users" value={kpis.totalUsers} color="primary" />
        <DashboardCard icon={CubeIcon} label="Total Products" value={kpis.totalProducts} color="success" />
        <DashboardCard icon={ClockIcon} label="Avg Rental Duration" value={`${kpis.averageRentalDuration} mo`} color="accent" />
      </div>

      {/* Retention */}
      {retention && (
        <div className="glass-card p-5 mb-6 flex items-center gap-6 flex-wrap">
          <div>
            <p className="text-dark-500 text-xs mb-1">Customer Retention Rate</p>
            <p className="text-2xl font-bold text-gradient font-display">{retention.retentionRate}%</p>
          </div>
          <div>
            <p className="text-dark-500 text-xs mb-1">Total Customers</p>
            <p className="text-xl font-bold text-dark-100">{retention.total_customers}</p>
          </div>
          <div>
            <p className="text-dark-500 text-xs mb-1">Repeat Customers</p>
            <p className="text-xl font-bold text-dark-100">{retention.repeat_customers}</p>
          </div>
        </div>
      )}

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2 glass-card p-5">
          <h3 className="font-semibold text-dark-200 mb-4 text-sm">Revenue & Rental Trend (12 months)</h3>
          <div className="h-72">
            <RevenueLineChart data={monthlyTrend} />
          </div>
        </div>
        <div className="glass-card p-5">
          <h3 className="font-semibold text-dark-200 mb-4 text-sm">Rental Status Breakdown</h3>
          <div className="h-72">
            <RentalStatusPieChart data={statusBreakdown} />
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="glass-card p-5">
          <h3 className="font-semibold text-dark-200 mb-4 text-sm">Category Performance</h3>
          <div className="h-64">
            <CategoryBarChart data={categories} />
          </div>
        </div>
        <div className="glass-card p-5">
          <h3 className="font-semibold text-dark-200 mb-4 text-sm">Top Rented Products</h3>
          <div className="h-64">
            <TopProductsBarChart data={topProducts} />
          </div>
        </div>
      </div>
    </div>
  );
}
