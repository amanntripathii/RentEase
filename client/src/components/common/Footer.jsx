import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-dark-950 border-t border-dark-800/60 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          {/* Brand */}
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-primary-500 to-primary-700 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">R</span>
              </div>
              <span className="font-display font-bold text-xl text-dark-50">
                Rent<span className="text-primary-400">Ease</span>
              </span>
            </Link>
            <p className="text-dark-400 text-sm leading-relaxed max-w-sm">
              Affordable furniture and appliance rentals for students, working professionals, 
              and people on the move. Flexible monthly plans, zero hassle.
            </p>
            <div className="flex items-center gap-4 mt-6">
              {['📧 support@rentease.com', '📞 1800-0000-0000'].map((item) => (
                <span key={item} className="text-dark-500 text-xs">{item}</span>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-dark-200 font-semibold mb-4 text-sm">Quick Links</h4>
            <ul className="space-y-2">
              {[
                { to: '/products', label: 'Browse Products' },
                { to: '/products?category=furniture', label: 'Furniture' },
                { to: '/products?category=appliances', label: 'Appliances' },
                { to: '/about', label: 'About Us' },
                { to: '/contact', label: 'Contact' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-dark-400 hover:text-primary-400 text-sm transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Account */}
          <div>
            <h4 className="text-dark-200 font-semibold mb-4 text-sm">Account</h4>
            <ul className="space-y-2">
              {[
                { to: '/register', label: 'Sign Up' },
                { to: '/login', label: 'Login' },
                { to: '/dashboard', label: 'My Dashboard' },
                { to: '/rentals', label: 'My Rentals' },
                { to: '/admin/login', label: 'Admin Portal' },
              ].map((link) => (
                <li key={link.to}>
                  <Link to={link.to} className="text-dark-400 hover:text-primary-400 text-sm transition-colors duration-200">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="border-t border-dark-800/60 mt-10 pt-6 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-dark-500 text-sm">
            © {new Date().getFullYear()} RentEase. All rights reserved.
          </p>
          <div className="flex items-center gap-6">
            {['Privacy Policy', 'Terms of Service', 'Refund Policy'].map((item) => (
              <Link key={item} to="#" className="text-dark-500 hover:text-dark-300 text-xs transition-colors">
                {item}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}
