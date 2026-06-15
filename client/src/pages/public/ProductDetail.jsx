import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { productService } from '../../services/product.service';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { formatCurrency } from '../../utils/formatters';
import { RENTAL_DURATIONS } from '../../utils/constants';
import { PageLoader, ErrorState } from '../../components/common/StateComponents';
import toast from 'react-hot-toast';
import {
  ShoppingCartIcon, CheckBadgeIcon, CubeIcon,
  TagIcon, CalendarIcon, TruckIcon, ArrowLeftIcon,
} from '@heroicons/react/24/outline';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart, isInCart } = useCart();
  const { isAuthenticated } = useAuth();

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedDuration, setSelectedDuration] = useState(3);
  const [quantity, setQuantity] = useState(1);
  const [adding, setAdding] = useState(false);

  const inCart = product ? isInCart(product.id) : false;

  useEffect(() => {
    setLoading(true);
    productService.getById(id)
      .then((res) => {
        setProduct(res.data.data.product);
        document.title = `${res.data.data.product.name} — RentEase`;
      })
      .catch((err) => setError(err?.response?.data?.message || 'Product not found'))
      .finally(() => setLoading(false));
  }, [id]);

  const handleAddToCart = async () => {
    if (!isAuthenticated) { navigate('/login'); return; }
    if (inCart) { navigate('/cart'); return; }
    try {
      setAdding(true);
      await addToCart(product.id, quantity, selectedDuration);
      toast.success(`Added to cart! ${selectedDuration} month(s) rental.`);
    } catch (err) {
      toast.error(err?.response?.data?.message || 'Failed to add to cart');
    } finally {
      setAdding(false);
    }
  };

  if (loading) return <PageLoader />;
  if (error || !product) return (
    <div className="page-container">
      <ErrorState message={error} />
    </div>
  );

  const totalRent = parseFloat(product.monthly_rent) * quantity * selectedDuration;
  const grandTotal = totalRent + parseFloat(product.security_deposit) * quantity;

  const conditionBadgeMap = {
    new: 'badge-active', excellent: 'badge-confirmed', good: 'badge-pending', fair: 'badge-open',
  };

  return (
    <div className="page-container">
      <button onClick={() => navigate(-1)} className="btn-ghost btn-sm mb-6 gap-2">
        <ArrowLeftIcon className="w-4 h-4" /> Back
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Image */}
        <div className="glass-card overflow-hidden rounded-2xl aspect-[4/3] bg-dark-800">
          <img
            src={product.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700'}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=700'; }}
          />
        </div>

        {/* Details */}
        <div className="space-y-6">
          {/* Header */}
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-sm text-primary-400 font-medium">{product.brand}</span>
              <span className="text-dark-700">•</span>
              <span className="text-sm text-dark-500 capitalize">{product.subcategory?.replace(/_/g, ' ')}</span>
              <span className={`badge ml-2 ${conditionBadgeMap[product.condition]}`}>
                {product.condition}
              </span>
            </div>
            <h1 className="font-display font-bold text-2xl sm:text-3xl text-dark-50 mb-3">{product.name}</h1>
            <p className="text-dark-400 leading-relaxed">{product.description}</p>
          </div>

          {/* Specs */}
          {product.dimensions && (
            <div className="flex items-center gap-2 text-dark-400 text-sm">
              <CubeIcon className="w-4 h-4 text-primary-400" />
              <span>Dimensions: {product.dimensions}</span>
            </div>
          )}

          {/* Pricing */}
          <div className="glass-card-light p-5 rounded-xl space-y-3">
            <div className="flex items-end justify-between">
              <div>
                <p className="text-dark-500 text-xs mb-1">Monthly Rent</p>
                <p className="text-3xl font-bold text-gradient font-display">{formatCurrency(product.monthly_rent)}<span className="text-base text-dark-400 font-normal">/mo</span></p>
              </div>
              <div className="text-right">
                <p className="text-dark-500 text-xs mb-1">Security Deposit</p>
                <p className="text-xl font-semibold text-dark-200">{formatCurrency(product.security_deposit)}</p>
                <p className="text-dark-600 text-xs">Refundable</p>
              </div>
            </div>
            <div className="border-t border-dark-700/60 pt-3">
              <p className={`text-sm font-medium ${product.quantity_available > 0 ? 'text-success-400' : 'text-danger-400'}`}>
                {product.quantity_available > 0
                  ? `✓ In Stock (${product.quantity_available} available)`
                  : '✗ Currently Out of Stock'}
              </p>
            </div>
          </div>

          {/* Rental Duration */}
          <div>
            <label className="label flex items-center gap-2">
              <CalendarIcon className="w-4 h-4 text-primary-400" />
              Rental Duration (months)
            </label>
            <div className="flex flex-wrap gap-2">
              {RENTAL_DURATIONS.map((d) => (
                <button
                  key={d}
                  onClick={() => setSelectedDuration(d)}
                  className={`px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 ${
                    selectedDuration === d
                      ? 'bg-primary-600 text-white shadow-glow'
                      : 'bg-dark-800 text-dark-300 hover:bg-dark-700 border border-dark-600'
                  }`}
                >
                  {d} {d === 1 ? 'month' : 'months'}
                </button>
              ))}
            </div>
          </div>

          {/* Quantity */}
          {product.quantity_available > 1 && (
            <div>
              <label className="label">Quantity</label>
              <div className="flex items-center gap-3">
                <button onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="w-9 h-9 rounded-lg bg-dark-800 border border-dark-600 text-dark-300 hover:bg-dark-700 transition-all flex items-center justify-center text-lg font-bold">−</button>
                <span className="text-dark-100 font-semibold w-8 text-center">{quantity}</span>
                <button onClick={() => setQuantity((q) => Math.min(product.quantity_available, q + 1))} className="w-9 h-9 rounded-lg bg-dark-800 border border-dark-600 text-dark-300 hover:bg-dark-700 transition-all flex items-center justify-center text-lg font-bold">+</button>
              </div>
            </div>
          )}

          {/* Cost Summary */}
          <div className="glass-card p-4 space-y-2 text-sm">
            <div className="flex justify-between text-dark-400">
              <span>Rent ({selectedDuration} mo × {quantity} unit)</span>
              <span>{formatCurrency(totalRent)}</span>
            </div>
            <div className="flex justify-between text-dark-400">
              <span>Security Deposit ({quantity} unit)</span>
              <span>{formatCurrency(parseFloat(product.security_deposit) * quantity)}</span>
            </div>
            <div className="border-t border-dark-700/60 pt-2 flex justify-between font-bold text-dark-100">
              <span>Total at checkout</span>
              <span className="text-gradient">{formatCurrency(grandTotal)}</span>
            </div>
          </div>

          {/* CTA */}
          <div className="flex gap-3">
            <button
              onClick={handleAddToCart}
              disabled={adding || product.quantity_available === 0}
              className="btn-primary flex-1 btn-lg justify-center"
            >
              {adding ? (
                <span className="flex items-center gap-2">
                  <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Adding…
                </span>
              ) : inCart ? (
                <span className="flex items-center gap-2"><CheckBadgeIcon className="w-5 h-5" /> Go to Cart</span>
              ) : (
                <span className="flex items-center gap-2"><ShoppingCartIcon className="w-5 h-5" /> Add to Cart</span>
              )}
            </button>
          </div>

          {/* Perks */}
          <div className="flex flex-wrap gap-4 text-xs text-dark-500">
            <span className="flex items-center gap-1.5"><TruckIcon className="w-4 h-4 text-primary-400" /> Free delivery & setup</span>
            <span className="flex items-center gap-1.5"><TagIcon className="w-4 h-4 text-accent-400" /> Deposit refunded on return</span>
            <span className="flex items-center gap-1.5"><CheckBadgeIcon className="w-4 h-4 text-success-400" /> Quality inspected</span>
          </div>
        </div>
      </div>
    </div>
  );
}
