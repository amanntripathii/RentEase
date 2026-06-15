import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { rentalService, orderService } from '../../services/index';
import DashboardCard from '../../components/dashboard/DashboardCard';
import { formatCurrency, formatDate, getInitials } from '../../utils/formatters';
import { RENTAL_STATUSES } from '../../utils/constants';
import { PageLoader } from '../../components/common/StateComponents';
import {
  CubeIcon, ClockIcon, CheckCircleIcon, CurrencyRupeeIcon,
  ArrowRightIcon, WrenchScrewdriverIcon, ShoppingCartIcon,
} from '@heroicons/react/24/outline';

export default function CustomerDashboard() {
  const { user } = useAuth();
  const [rentals, setRentals] = useState([]);
  const [orders, setOrders] = useState([]);
  const [totalOrders, setTotalOrders] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    document.title = 'Dashboard — RentEase';
    Promise.all([
      rentalService.getRentals({ limit: 5 }),
      orderService.getOrders({ limit: 3 }),
    ])
      .then(([rentalsRes, ordersRes]) => {
        setRentals(rentalsRes.data.data.rentals || []);
        setOrders(ordersRes.data.data.orders || []);
        setTotalOrders(ordersRes.data.data.pagination?.total || 0);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  const activeRentals = rentals.filter((r) => r.status === 'active' || r.status === 'confirmed');
  const totalMonthlyRent = activeRentals.reduce((sum, r) => sum + parseFloat(r.monthly_rent) * r.quantity, 0);

  return (
    <div className="page-container">
      {/* Header */}
      <div className="flex items-center gap-5 mb-8">
        {user?.profile_pic ? (
          <img src={user.profile_pic} alt={user.name} className="w-16 h-16 rounded-2xl object-cover shadow-glow" />
        ) : (
          <div className="w-16 h-16 bg-gradient-to-br from-primary-500 to-primary-700 rounded-2xl flex items-center justify-center text-white text-2xl font-bold font-display shadow-glow">
            {getInitials(user?.name)}
          </div>
        )}
        <div>
          <h1 className="font-display font-bold text-2xl text-dark-50">Welcome back, {user?.name?.split(' ')[0]}!</h1>
          <p className="text-dark-500 text-sm">{user?.email}</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <DashboardCard icon={CubeIcon} label="Active Rentals" value={activeRentals.length} sub="Currently renting" color="primary" />
        <DashboardCard icon={CurrencyRupeeIcon} label="Monthly Spend" value={formatCurrency(totalMonthlyRent)} sub="Active items" color="accent" />
        <DashboardCard icon={ClockIcon} label="Total Orders" value={totalOrders} sub="All time" color="success" to="/orders" />
        <DashboardCard icon={CheckCircleIcon} label="Completed Rentals" value={rentals.filter((r) => r.status === 'completed').length} sub="Returned items" color="warning" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Active Rentals */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-bold text-lg text-dark-100">Active Rentals</h2>
            <Link to="/rentals" className="btn-ghost btn-sm text-sm gap-1">View all <ArrowRightIcon className="w-4 h-4" /></Link>
          </div>

          {activeRentals.length === 0 ? (
            <div className="glass-card p-8 text-center">
              <ShoppingCartIcon className="w-10 h-10 text-dark-600 mx-auto mb-3" />
              <p className="text-dark-400 mb-4">No active rentals yet.</p>
              <Link to="/products" className="btn-primary btn-sm">Start Renting</Link>
            </div>
          ) : (
            <div className="space-y-3">
              {activeRentals.slice(0, 4).map((rental) => (
                <div key={rental.id} className="glass-card p-4 flex gap-4 items-center hover:border-primary-500/20 transition-all">
                  <div className="w-14 h-14 rounded-xl overflow-hidden bg-dark-800 flex-shrink-0">
                    <img
                      src={rental.product_image || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'}
                      alt={rental.product_name}
                      className="w-full h-full object-cover"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'; }}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-dark-100 text-sm truncate">{rental.product_name}</p>
                    <p className="text-dark-500 text-xs">
                      {formatDate(rental.start_date)} → {formatDate(rental.extended_end_date || rental.end_date)}
                    </p>
                  </div>
                  <div className="text-right flex-shrink-0">
                    <p className="font-semibold text-dark-100 text-sm">{formatCurrency(rental.monthly_rent)}<span className="text-dark-500 text-xs">/mo</span></p>
                    <span className={`badge text-xs ${RENTAL_STATUSES[rental.status]?.color}`}>{RENTAL_STATUSES[rental.status]?.label}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Quick Links */}
        <div>
          <h2 className="font-display font-bold text-lg text-dark-100 mb-4">Quick Actions</h2>
          <div className="space-y-2">
            {[
              { to: '/products', icon: ShoppingCartIcon, label: 'Browse Products', color: 'text-primary-400 bg-primary-500/10' },
              { to: '/rentals', icon: CubeIcon, label: 'Manage Rentals', color: 'text-accent-400 bg-accent-500/10' },
              { to: '/maintenance', icon: WrenchScrewdriverIcon, label: 'Report Issue', color: 'text-warning-500 bg-warning-500/10' },
              { to: '/profile', icon: CheckCircleIcon, label: 'Edit Profile', color: 'text-success-500 bg-success-500/10' },
            ].map((item) => (
              <Link key={item.to} to={item.to} className="glass-card p-4 flex items-center gap-3 hover:border-primary-500/20 transition-all group">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${item.color}`}>
                  <item.icon className="w-5 h-5" />
                </div>
                <span className="font-medium text-dark-200 text-sm group-hover:text-dark-50 transition-colors">{item.label}</span>
                <ArrowRightIcon className="w-4 h-4 text-dark-600 group-hover:text-primary-400 transition-colors ml-auto" />
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
