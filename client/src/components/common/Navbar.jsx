import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useState } from 'react';
import {
  ShoppingCartIcon, UserCircleIcon, Bars3Icon, XMarkIcon,
  ChevronDownIcon, HomeIcon, TagIcon, ArrowRightOnRectangleIcon,
  UserIcon, ClockIcon, WrenchScrewdriverIcon,
} from '@heroicons/react/24/outline';

export default function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const { cartCount } = useCart();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    setProfileOpen(false);
  };

  const navLinks = [
    { to: '/', label: 'Home' },
    { to: '/products', label: 'Products' },
    { to: '/about', label: 'About' },
    { to: '/contact', label: 'Contact' },
  ];

  return (
    <nav className="sticky top-0 z-50 bg-dark-950/90 backdrop-blur-md border-b border-dark-800/60">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center shadow-glow group-hover:shadow-glow transition-all duration-300">
              <span className="text-white font-bold text-sm">R</span>
            </div>
            <span className="font-display font-bold text-xl text-dark-50">
              Rent<span className="text-primary-400">Ease</span>
            </span>
          </Link>

          {/* Desktop Nav */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.to === '/'}
                className={({ isActive }) =>
                  `px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                    isActive
                      ? 'text-primary-400 bg-primary-500/10'
                      : 'text-dark-300 hover:text-dark-100 hover:bg-dark-800/60'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </div>

          {/* Right side */}
          <div className="hidden md:flex items-center gap-2">
            {/* Cart */}
            <Link to="/cart" className="relative p-2 rounded-xl hover:bg-dark-800 text-dark-300 hover:text-dark-100 transition-all duration-200">
              <ShoppingCartIcon className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-primary-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-scale-in">
                  {cartCount > 9 ? '9+' : cartCount}
                </span>
              )}
            </Link>

            {isAuthenticated ? (
              <div className="relative">
                <button
                  onClick={() => setProfileOpen(!profileOpen)}
                  className="flex items-center gap-2 px-3 py-1.5 rounded-xl hover:bg-dark-800 text-dark-200 transition-all duration-200"
                >
                  {user?.profile_pic ? (
                    <img src={user.profile_pic} alt={user.name} className="w-7 h-7 rounded-full object-cover border border-dark-700/60" />
                  ) : (
                    <div className="w-7 h-7 bg-gradient-to-br from-primary-500 to-primary-700 rounded-full flex items-center justify-center text-white text-xs font-bold">
                      {user?.name?.[0]?.toUpperCase() || 'U'}
                    </div>
                  )}
                  <span className="text-sm font-medium max-w-[100px] truncate">{user?.name?.split(' ')[0]}</span>
                  <ChevronDownIcon className={`w-4 h-4 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                </button>

                {profileOpen && (
                  <div className="absolute right-0 mt-2 w-52 glass-card py-2 animate-slide-down" onClick={() => setProfileOpen(false)}>
                    <Link to="/dashboard" className="flex items-center gap-3 px-4 py-2.5 hover:bg-dark-800/60 text-dark-200 hover:text-dark-50 text-sm transition-colors">
                      <HomeIcon className="w-4 h-4" /> Dashboard
                    </Link>
                    <Link to="/rentals" className="flex items-center gap-3 px-4 py-2.5 hover:bg-dark-800/60 text-dark-200 hover:text-dark-50 text-sm transition-colors">
                      <ClockIcon className="w-4 h-4" /> My Rentals
                    </Link>
                    <Link to="/maintenance" className="flex items-center gap-3 px-4 py-2.5 hover:bg-dark-800/60 text-dark-200 hover:text-dark-50 text-sm transition-colors">
                      <WrenchScrewdriverIcon className="w-4 h-4" /> Maintenance
                    </Link>
                    <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 hover:bg-dark-800/60 text-dark-200 hover:text-dark-50 text-sm transition-colors">
                      <UserIcon className="w-4 h-4" /> Profile
                    </Link>
                    <div className="border-t border-dark-700/60 my-1" />
                    <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-dark-800/60 text-danger-400 hover:text-danger-300 text-sm transition-colors">
                      <ArrowRightOnRectangleIcon className="w-4 h-4" /> Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-ghost btn-sm text-sm">Login</Link>
                <Link to="/register" className="btn-primary btn-sm text-sm">Get Started</Link>
              </div>
            )}
          </div>

          {/* Mobile hamburger */}
          <div className="flex md:hidden items-center gap-3">
            <Link to="/cart" className="relative p-2 text-dark-300">
              <ShoppingCartIcon className="w-5 h-5" />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary-500 text-white text-xs rounded-full flex items-center justify-center">{cartCount}</span>
              )}
            </Link>
            <button onClick={() => setMobileOpen(!mobileOpen)} className="p-2 text-dark-300 hover:text-dark-100">
              {mobileOpen ? <XMarkIcon className="w-6 h-6" /> : <Bars3Icon className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile menu */}
      {mobileOpen && (
        <div className="md:hidden bg-dark-950/95 backdrop-blur-md border-t border-dark-800/60 px-4 py-4 animate-slide-down space-y-1">
          {navLinks.map((link) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} className="block px-4 py-3 rounded-xl text-dark-300 hover:text-dark-100 hover:bg-dark-800/60 transition-all" onClick={() => setMobileOpen(false)}>
              {link.label}
            </NavLink>
          ))}
          <div className="border-t border-dark-800/60 pt-3 mt-2 space-y-1">
            {isAuthenticated ? (
              <>
                <Link to="/dashboard" className="block px-4 py-3 rounded-xl text-dark-300 hover:bg-dark-800/60 transition-all" onClick={() => setMobileOpen(false)}>Dashboard</Link>
                <Link to="/rentals" className="block px-4 py-3 rounded-xl text-dark-300 hover:bg-dark-800/60 transition-all" onClick={() => setMobileOpen(false)}>My Rentals</Link>
                <Link to="/profile" className="block px-4 py-3 rounded-xl text-dark-300 hover:bg-dark-800/60 transition-all" onClick={() => setMobileOpen(false)}>Profile</Link>
                <button onClick={() => { handleLogout(); setMobileOpen(false); }} className="block w-full text-left px-4 py-3 rounded-xl text-danger-400 hover:bg-dark-800/60 transition-all">Logout</button>
              </>
            ) : (
              <>
                <Link to="/login" className="block px-4 py-3 rounded-xl text-dark-300 hover:bg-dark-800/60 transition-all" onClick={() => setMobileOpen(false)}>Login</Link>
                <Link to="/register" className="block px-4 py-3 rounded-xl bg-primary-600/20 text-primary-400 transition-all" onClick={() => setMobileOpen(false)}>Get Started</Link>
              </>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
