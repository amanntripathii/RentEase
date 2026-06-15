import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { formatCurrency } from '../../utils/formatters';
import { RENTAL_DURATIONS } from '../../utils/constants';
import { EmptyState } from '../../components/common/StateComponents';
import { ShoppingCartIcon, TrashIcon, PlusIcon, MinusIcon, ArrowRightIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';

export default function Cart() {
  const { cart, loading, updateItem, removeItem } = useCart();
  const navigate = useNavigate();

  useEffect(() => { document.title = 'Cart — RentEase'; }, []);

  const handleUpdateQuantity = async (item, delta) => {
    const newQty = item.quantity + delta;
    if (newQty < 1) return;
    if (newQty > item.quantity_available) { toast.error('Not enough stock available'); return; }
    try {
      await updateItem(item.id, { quantity: newQty });
    } catch (err) { toast.error(err?.response?.data?.message || 'Failed to update'); }
  };

  const handleUpdateDuration = async (item, months) => {
    try {
      await updateItem(item.id, { rental_duration_months: months });
    } catch (err) { toast.error('Failed to update duration'); }
  };

  const handleRemove = async (item) => {
    try {
      await removeItem(item.id);
      toast.success(`${item.name} removed from cart`);
    } catch { toast.error('Failed to remove item'); }
  };

  if (loading) return <div className="page-container"><div className="animate-pulse text-dark-500">Loading cart…</div></div>;

  return (
    <div className="page-container">
      <h1 className="section-header text-3xl mb-8">Your Cart</h1>

      {cart.items.length === 0 ? (
        <EmptyState
          icon={ShoppingCartIcon}
          title="Your cart is empty"
          description="Browse our collection and add items you'd like to rent."
          action={<Link to="/products" className="btn-primary btn-sm">Browse Products</Link>}
        />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {cart.items.map((item) => (
              <div key={item.id} className="glass-card p-5">
                <div className="flex gap-4">
                  {/* Image */}
                  <Link to={`/products/${item.product_id}`} className="flex-shrink-0">
                    <div className="w-20 h-20 rounded-xl overflow-hidden bg-dark-800">
                      <img
                        src={item.image_url || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'}
                        alt={item.name}
                        className="w-full h-full object-cover hover:scale-110 transition-transform"
                        onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'; }}
                      />
                    </div>
                  </Link>

                  {/* Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <div>
                        <p className="text-xs text-primary-400 font-medium mb-0.5">{item.brand}</p>
                        <Link to={`/products/${item.product_id}`} className="text-dark-100 font-semibold hover:text-primary-300 transition-colors line-clamp-1">
                          {item.name}
                        </Link>
                      </div>
                      <button onClick={() => handleRemove(item)} className="p-1.5 rounded-lg hover:bg-danger-500/10 text-dark-500 hover:text-danger-400 transition-all flex-shrink-0">
                        <TrashIcon className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Quantity */}
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-dark-500 text-xs">Qty:</span>
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => handleUpdateQuantity(item, -1)} disabled={item.quantity <= 1} className="w-6 h-6 rounded-md bg-dark-800 border border-dark-600 text-dark-300 hover:bg-dark-700 disabled:opacity-30 transition-all flex items-center justify-center text-xs font-bold">−</button>
                        <span className="text-dark-100 text-sm font-medium w-6 text-center">{item.quantity}</span>
                        <button onClick={() => handleUpdateQuantity(item, 1)} disabled={item.quantity >= item.quantity_available} className="w-6 h-6 rounded-md bg-dark-800 border border-dark-600 text-dark-300 hover:bg-dark-700 disabled:opacity-30 transition-all flex items-center justify-center text-xs font-bold">+</button>
                      </div>
                    </div>

                    {/* Duration */}
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-dark-500 text-xs">Duration:</span>
                      <div className="flex flex-wrap gap-1">
                        {RENTAL_DURATIONS.slice(0, 5).map((d) => (
                          <button
                            key={d}
                            onClick={() => handleUpdateDuration(item, d)}
                            className={`px-2 py-0.5 rounded-md text-xs font-medium transition-all ${
                              item.rental_duration_months === d
                                ? 'bg-primary-600 text-white'
                                : 'bg-dark-800 text-dark-400 hover:bg-dark-700 border border-dark-700'
                            }`}
                          >
                            {d}mo
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Item subtotal */}
                <div className="mt-4 pt-3 border-t border-dark-800/60 flex items-center justify-between text-sm">
                  <span className="text-dark-500">
                    {formatCurrency(item.monthly_rent)} × {item.rental_duration_months}mo × {item.quantity}
                  </span>
                  <span className="font-semibold text-dark-100">
                    {formatCurrency(parseFloat(item.monthly_rent) * item.rental_duration_months * item.quantity)}
                  </span>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 sticky top-20">
              <h2 className="font-display font-bold text-lg text-dark-50 mb-5">Order Summary</h2>
              <div className="space-y-3 text-sm mb-5">
                <div className="flex justify-between text-dark-400">
                  <span>Subtotal Rent</span>
                  <span>{formatCurrency(cart.totals.subtotalRent)}</span>
                </div>
                <div className="flex justify-between text-dark-400">
                  <span>Security Deposit</span>
                  <span>{formatCurrency(cart.totals.totalDeposit)}</span>
                </div>
                <div className="flex justify-between text-dark-500 text-xs">
                  <span className="text-dark-600 italic">Deposit is refundable</span>
                </div>
                <div className="border-t border-dark-700/60 pt-3 flex justify-between font-bold text-base text-dark-50">
                  <span>Grand Total</span>
                  <span className="text-gradient">{formatCurrency(cart.totals.grandTotal)}</span>
                </div>
              </div>

              <button onClick={() => navigate('/checkout')} className="btn-primary w-full justify-center py-3">
                Proceed to Checkout <ArrowRightIcon className="w-4 h-4" />
              </button>

              <Link to="/products" className="btn-ghost w-full justify-center mt-3 text-sm">
                Continue Shopping
              </Link>

              <div className="mt-5 p-3 bg-dark-800/50 rounded-xl text-xs text-dark-500 text-center">
                🔒 Secure checkout. Deposit fully refunded on return.
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
