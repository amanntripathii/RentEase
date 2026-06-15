import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import {
  HomeIcon, CubeIcon, ShoppingCartIcon, TruckIcon,
  WrenchScrewdriverIcon, UsersIcon, ChartBarIcon, ArrowRightOnRectangleIcon,
} from '@heroicons/react/24/outline';

const NAV_ITEMS = [
  { to: '/admin/dashboard', icon: HomeIcon, label: 'Dashboard' },
  { to: '/admin/products', icon: CubeIcon, label: 'Products' },
  { to: '/admin/orders', icon: ShoppingCartIcon, label: 'Orders' },
  { to: '/admin/rentals', icon: TruckIcon, label: 'Rentals' },
  { to: '/admin/maintenance', icon: WrenchScrewdriverIcon, label: 'Maintenance' },
  { to: '/admin/users', icon: UsersIcon, label: 'Users' },
];

export default function AdminLayout({ children }) {
  const { admin, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => { logout(); navigate('/admin/login'); };

  return (
    <div className="flex min-h-screen">
      {/* Sidebar */}
      <aside className="w-64 bg-dark-950 border-r border-dark-800/60 flex flex-col fixed inset-y-0 left-0 z-30">
        <div className="p-5 border-b border-dark-800/60">
          <Link to="/admin/dashboard" className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-accent-500 to-accent-700 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">R</span>
            </div>
            <div>
              <span className="font-display font-bold text-dark-50">RentEase</span>
              <span className="block text-accent-400 text-xs font-medium">Admin Panel</span>
            </div>
          </Link>
        </div>

        <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 ${
                  isActive
                    ? 'bg-accent-500/15 text-accent-400 border border-accent-500/20'
                    : 'text-dark-400 hover:bg-dark-800/60 hover:text-dark-100'
                }`
              }
            >
              <item.icon className="w-5 h-5 flex-shrink-0" />
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-dark-800/60">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 bg-gradient-to-br from-accent-500/30 to-accent-700/30 rounded-xl flex items-center justify-center text-accent-400 text-sm font-bold border border-accent-500/20">
              {admin?.name?.[0]?.toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-dark-200 text-sm font-medium truncate">{admin?.name}</p>
              <p className="text-dark-600 text-xs truncate">Administrator</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-dark-400 hover:text-danger-400 hover:bg-dark-800/60 transition-all text-sm">
            <ArrowRightOnRectangleIcon className="w-4 h-4" /> Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="ml-64 flex-1 min-h-screen">
        {children}
      </main>
    </div>
  );
}
