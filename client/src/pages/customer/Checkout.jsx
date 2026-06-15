import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { orderService } from '../../services/index';
import { formatCurrency, getErrorMessage } from '../../utils/formatters';
import { INDIAN_STATES } from '../../utils/constants';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';
import {
  CheckCircleIcon, TruckIcon, CreditCardIcon, ChevronRightIcon,
} from '@heroicons/react/24/outline';

const STEPS = [
  { id: 1, label: 'Delivery Details', icon: TruckIcon },
  { id: 2, label: 'Rental Details', icon: CheckCircleIcon },
  { id: 3, label: 'Payment', icon: CreditCardIcon },
];

export default function Checkout() {
  const { cart, clearCart } = useCart();
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [deliveryData, setDeliveryData] = useState(null);
  const [rentalData, setRentalData] = useState(null);
  const [placing, setPlacing] = useState(false);
  const [orderId, setOrderId] = useState(null);

  const { register: regStep1, handleSubmit: handleStep1, formState: { errors: errors1 } } = useForm();
  const { register: regStep2, handleSubmit: handleStep2, formState: { errors: errors2 } } = useForm({ defaultValues: { delivery_date: '' } });

  useEffect(() => {
    document.title = 'Checkout — RentEase';
    if (cart.items.length === 0 && !orderId) navigate('/cart');
  }, [cart, orderId]);

  const onStep1 = (data) => { setDeliveryData(data); setStep(2); };
  const onStep2 = (data) => { setRentalData(data); setStep(3); };

  const placeOrder = async () => {
    try {
      setPlacing(true);
      const res = await orderService.checkout({
        deliveryAddress: {
          line1: deliveryData.line1,
          city: deliveryData.city,
          state: deliveryData.state,
          pincode: deliveryData.pincode,
          phone: deliveryData.phone,
        },
        deliveryDate: rentalData.delivery_date,
      });
      const oid = res.data.data.order.id;
      setOrderId(oid);
      clearCart();
      toast.success('Order placed successfully! 🎉');
      setStep(4);
    } catch (err) {
      toast.error(getErrorMessage(err));
    } finally {
      setPlacing(false);
    }
  };

  // Success state
  if (step === 4) {
    return (
      <div className="page-container max-w-lg text-center">
        <div className="glass-card p-10 animate-scale-in">
          <div className="w-20 h-20 bg-success-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border-2 border-success-500/30">
            <CheckCircleIcon className="w-10 h-10 text-success-400" />
          </div>
          <h1 className="font-display font-bold text-2xl text-dark-50 mb-3">Order Confirmed!</h1>
          <p className="text-dark-400 mb-2">Your rental has been confirmed.</p>
          <p className="text-dark-600 text-sm font-mono bg-dark-800 rounded-lg px-4 py-2 inline-block mb-6">Order #{orderId?.slice(0, 8).toUpperCase()}</p>
          <p className="text-dark-500 text-sm mb-8">Our team will deliver and set up your items by <strong className="text-dark-300">{rentalData?.delivery_date}</strong>. You'll receive a confirmation call.</p>
          <div className="flex gap-3 justify-center">
            <button onClick={() => navigate('/dashboard')} className="btn-primary">Go to Dashboard</button>
            <button onClick={() => navigate('/rentals')} className="btn-secondary">My Rentals</button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container max-w-4xl">
      <h1 className="section-header text-3xl mb-8">Checkout</h1>

      {/* Step indicators */}
      <div className="flex items-center mb-10">
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex items-center flex-1">
            <div className={`flex items-center gap-2 ${step >= s.id ? 'text-primary-400' : 'text-dark-600'}`}>
              <div className={`w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold border-2 transition-all ${step === s.id ? 'bg-primary-600 border-primary-500 text-white shadow-glow' : step > s.id ? 'bg-primary-600/20 border-primary-500/50 text-primary-400' : 'bg-dark-800 border-dark-600 text-dark-500'}`}>
                {step > s.id ? '✓' : s.id}
              </div>
              <span className="text-sm font-medium hidden sm:block">{s.label}</span>
            </div>
            {i < STEPS.length - 1 && (
              <div className={`h-0.5 flex-1 mx-3 ${step > s.id ? 'bg-primary-500/50' : 'bg-dark-700'} transition-all`} />
            )}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Form */}
        <div className="lg:col-span-2">
          {/* Step 1: Delivery */}
          {step === 1 && (
            <div className="glass-card p-6 animate-fade-in">
              <h2 className="font-display font-semibold text-lg text-dark-100 mb-5 flex items-center gap-2"><TruckIcon className="w-5 h-5 text-primary-400" />Delivery Address</h2>
              <form onSubmit={handleStep1(onStep1)} className="space-y-4">
                <div>
                  <label className="label">Address Line 1</label>
                  <input {...regStep1('line1', { required: 'Address required' })} className={`input ${errors1.line1 ? 'input-error' : ''}`} placeholder="Flat/House No, Street, Area" />
                  {errors1.line1 && <p className="text-danger-400 text-xs mt-1">{errors1.line1.message}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">City</label>
                    <input {...regStep1('city', { required: 'Required' })} className={`input ${errors1.city ? 'input-error' : ''}`} placeholder="Bangalore" />
                  </div>
                  <div>
                    <label className="label">State</label>
                    <select {...regStep1('state', { required: 'Required' })} className="input">
                      <option value="">Select state</option>
                      {INDIAN_STATES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="label">Pincode</label>
                    <input {...regStep1('pincode', { required: 'Required', pattern: { value: /^\d{6}$/, message: 'Valid 6-digit pincode' } })} className={`input ${errors1.pincode ? 'input-error' : ''}`} placeholder="560001" maxLength={6} />
                    {errors1.pincode && <p className="text-danger-400 text-xs mt-1">{errors1.pincode.message}</p>}
                  </div>
                  <div>
                    <label className="label">Phone</label>
                    <input {...regStep1('phone', { required: 'Required', pattern: { value: /^[6-9]\d{9}$/, message: 'Valid 10-digit mobile' } })} className={`input ${errors1.phone ? 'input-error' : ''}`} placeholder="9876543210" />
                    {errors1.phone && <p className="text-danger-400 text-xs mt-1">{errors1.phone.message}</p>}
                  </div>
                </div>
                <button type="submit" className="btn-primary mt-2 gap-2">Next: Rental Details <ChevronRightIcon className="w-4 h-4" /></button>
              </form>
            </div>
          )}

          {/* Step 2: Rental */}
          {step === 2 && (
            <div className="glass-card p-6 animate-fade-in">
              <h2 className="font-display font-semibold text-lg text-dark-100 mb-5 flex items-center gap-2"><CheckCircleIcon className="w-5 h-5 text-primary-400" />Rental Details</h2>
              <form onSubmit={handleStep2(onStep2)} className="space-y-4">
                <div>
                  <label className="label">Preferred Delivery Date</label>
                  <input
                    type="date"
                    {...regStep2('delivery_date', {
                      required: 'Please select delivery date',
                      validate: (v) => new Date(v) >= new Date(Date.now() + 86400000) || 'Date must be tomorrow or later',
                    })}
                    className={`input ${errors2.delivery_date ? 'input-error' : ''}`}
                    min={new Date(Date.now() + 86400000).toISOString().split('T')[0]}
                  />
                  {errors2.delivery_date && <p className="text-danger-400 text-xs mt-1">{errors2.delivery_date.message}</p>}
                </div>
                <div className="bg-dark-800/50 rounded-xl p-4 text-sm">
                  <p className="text-dark-400 font-medium mb-2">Rental durations set in cart:</p>
                  {cart.items.map((item) => (
                    <div key={item.id} className="flex justify-between text-dark-500 text-xs py-1">
                      <span>{item.name}</span>
                      <span>{item.rental_duration_months} month(s)</span>
                    </div>
                  ))}
                </div>
                <div className="flex gap-3">
                  <button type="button" onClick={() => setStep(1)} className="btn-secondary">Back</button>
                  <button type="submit" className="btn-primary gap-2">Next: Payment <ChevronRightIcon className="w-4 h-4" /></button>
                </div>
              </form>
            </div>
          )}

          {/* Step 3: Payment */}
          {step === 3 && (
            <div className="glass-card p-6 animate-fade-in">
              <h2 className="font-display font-semibold text-lg text-dark-100 mb-5 flex items-center gap-2"><CreditCardIcon className="w-5 h-5 text-primary-400" />Payment Confirmation</h2>
              <div className="bg-dark-800/50 rounded-xl p-6 mb-6 text-center border border-dashed border-dark-600">
                <p className="text-dark-400 text-sm mb-2">🔒 Secure Mock Payment</p>
                <p className="text-3xl font-bold text-gradient font-display mb-1">{formatCurrency(cart.totals.grandTotal)}</p>
                <p className="text-dark-600 text-xs">Includes rent + refundable deposit</p>
              </div>
              <div className="space-y-3 mb-6 text-sm">
                <div className="flex justify-between text-dark-400 py-2 border-b border-dark-800/60">
                  <span>Delivery to</span>
                  <span className="text-dark-200 text-right max-w-[60%]">{deliveryData?.line1}, {deliveryData?.city}</span>
                </div>
                <div className="flex justify-between text-dark-400 py-2 border-b border-dark-800/60">
                  <span>Delivery date</span>
                  <span className="text-dark-200">{rentalData?.delivery_date}</span>
                </div>
                <div className="flex justify-between text-dark-400 py-2 border-b border-dark-800/60">
                  <span>Items</span>
                  <span className="text-dark-200">{cart.items.length} item(s)</span>
                </div>
              </div>
              <div className="flex gap-3">
                <button onClick={() => setStep(2)} className="btn-secondary">Back</button>
                <button onClick={placeOrder} disabled={placing} className="btn-primary flex-1 justify-center py-3">
                  {placing ? (
                    <span className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      Placing Order…
                    </span>
                  ) : '✓ Confirm & Place Order'}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Order Summary Sidebar */}
        <div className="glass-card p-5 h-fit sticky top-20">
          <h3 className="font-display font-semibold text-dark-100 mb-4">Order Summary</h3>
          <div className="space-y-3 mb-4 max-h-64 overflow-y-auto pr-1">
            {cart.items.map((item) => (
              <div key={item.id} className="flex items-center gap-3 text-sm">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-dark-800 flex-shrink-0">
                  <img src={item.image_url} alt={item.name} className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100'; }} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-dark-200 truncate text-xs">{item.name}</p>
                  <p className="text-dark-600 text-xs">{item.rental_duration_months}mo × {item.quantity}</p>
                </div>
                <p className="text-dark-300 text-xs font-medium">{formatCurrency(parseFloat(item.monthly_rent) * item.rental_duration_months * item.quantity)}</p>
              </div>
            ))}
          </div>
          <div className="space-y-2 pt-3 border-t border-dark-700/60 text-sm">
            <div className="flex justify-between text-dark-500">
              <span>Rent Total</span>
              <span>{formatCurrency(cart.totals.subtotalRent)}</span>
            </div>
            <div className="flex justify-between text-dark-500">
              <span>Deposit</span>
              <span>{formatCurrency(cart.totals.totalDeposit)}</span>
            </div>
            <div className="flex justify-between font-bold text-dark-100 pt-2 border-t border-dark-700/60">
              <span>Grand Total</span>
              <span className="text-gradient">{formatCurrency(cart.totals.grandTotal)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
