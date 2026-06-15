import { Link } from 'react-router-dom';
import { ShoppingCartIcon, StarIcon, EyeIcon } from '@heroicons/react/24/outline';
import { StarIcon as StarSolid } from '@heroicons/react/24/solid';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatters';
import { useState } from 'react';
import toast from 'react-hot-toast';
import { useNavigate } from 'react-router-dom';

export default function ProductCard({ product }) {
  const { addToCart, isInCart } = useCart();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const inCart = isInCart(product.id);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!isAuthenticated) {
      toast.error('Please login to add items to cart');
      navigate('/login');
      return;
    }
    if (inCart) {
      navigate('/cart');
      return;
    }

    try {
      setAdding(true);
      await addToCart(product.id, 1, 1);
      toast.success(`${product.name} added to cart!`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  const conditionColors = {
    new: 'text-success-400 bg-dark-950/90 border border-success-500/40 shadow-lg shadow-success-950/20',
    excellent: 'text-primary-400 bg-dark-950/90 border border-primary-500/40 shadow-lg shadow-primary-950/20',
    good: 'text-warning-400 bg-dark-950/90 border border-warning-500/40 shadow-lg shadow-warning-950/20',
    fair: 'text-danger-400 bg-dark-950/90 border border-danger-500/40 shadow-lg shadow-danger-950/20',
  };

  return (
    <Link to={`/products/${product.id}`} className="product-card group block">
      {/* Image */}
      <div className="relative overflow-hidden aspect-product bg-dark-800">
        <img
          src={product.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400'}
          alt={product.name}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          loading="lazy"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=400'; }}
        />

        {/* Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-dark-950/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

        {/* Badges */}
        <div className="absolute top-3 left-3 flex flex-col gap-1.5">
          {product.quantity_available === 0 && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full backdrop-blur-sm bg-dark-950/90 text-dark-400 border border-dark-700/40 shadow-lg shadow-dark-950/20">
              Out of Stock
            </span>
          )}
          {product.quantity_available > 0 && product.quantity_available <= 2 && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full backdrop-blur-sm bg-dark-950/90 text-warning-400 border border-warning-500/40 shadow-lg shadow-warning-950/20 animate-pulse">
              Only {product.quantity_available} left!
            </span>
          )}
        </div>

        {/* Condition badge */}
        <div className="absolute top-3 right-3">
          <span className={`text-[10px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full backdrop-blur-sm ${conditionColors[product.condition] || conditionColors.good}`}>
            {product.condition}
          </span>
        </div>

        {/* Quick view button */}
        <div className="absolute bottom-3 right-3 opacity-0 group-hover:opacity-100 transition-all duration-200 translate-y-2 group-hover:translate-y-0">
          <div className="p-2 bg-dark-950/90 backdrop-blur-sm rounded-lg text-dark-300 hover:text-primary-400 transition-colors">
            <EyeIcon className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Category */}
        <p className="text-xs text-primary-400 font-medium uppercase tracking-wider mb-1">
          {product.brand || product.subcategory}
        </p>

        {/* Name */}
        <h3 className="font-semibold text-dark-100 text-sm leading-snug mb-2 line-clamp-2 group-hover:text-primary-300 transition-colors">
          {product.name}
        </h3>

        {/* Pricing */}
        <div className="flex items-end justify-between mt-3">
          <div>
            <p className="text-xs text-dark-500 mb-0.5">Monthly Rent</p>
            <p className="text-xl font-bold text-gradient font-display">
              {formatCurrency(product.monthly_rent)}
            </p>
            <p className="text-xs text-dark-500 mt-0.5">
              + {formatCurrency(product.security_deposit)} deposit
            </p>
          </div>

          <button
            onClick={handleAddToCart}
            disabled={adding || product.quantity_available === 0}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-sm font-semibold transition-all duration-200 active:scale-95
              ${inCart
                ? 'bg-success-500/20 text-success-400 border border-success-500/30 hover:bg-success-500/30'
                : product.quantity_available === 0
                  ? 'bg-dark-800/50 text-dark-600 cursor-not-allowed'
                  : 'bg-primary-600/20 text-primary-400 border border-primary-500/30 hover:bg-primary-600/30'
              }`}
          >
            {adding ? (
              <div className="w-4 h-4 border-2 border-primary-400/30 border-t-primary-400 rounded-full animate-spin" />
            ) : (
              <ShoppingCartIcon className="w-4 h-4" />
            )}
            {inCart ? 'In Cart' : product.quantity_available === 0 ? 'N/A' : 'Add'}
          </button>
        </div>
      </div>
    </Link>
  );
}
