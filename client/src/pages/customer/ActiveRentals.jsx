import { useEffect, useState } from 'react';
import { rentalService } from '../../services/index';
import { formatCurrency, formatDate, daysRemaining, getErrorMessage } from '../../utils/formatters';
import { RENTAL_STATUSES } from '../../utils/constants';
import { EmptyState, PageLoader } from '../../components/common/StateComponents';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import { CubeIcon, ArrowPathIcon, CalendarDaysIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function ActiveRentals() {
  const [rentals, setRentals] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [selectedRental, setSelectedRental] = useState(null);
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [showExtendModal, setShowExtendModal] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    document.title = 'Active Rentals — RentEase';
    fetchRentals();
  }, [page]);

  const fetchRentals = async () => {
    try {
      setLoading(true);
      const res = await rentalService.getRentals({ page, limit: 8, status: 'active' });
      // Also get confirmed
      const res2 = await rentalService.getRentals({ page, limit: 8, status: 'confirmed' });
      const all = [...(res.data.data.rentals || []), ...(res2.data.data.rentals || [])];
      setRentals(all);
      setPagination(res.data.data.pagination || {});
    } catch { setRentals([]); }
    finally { setLoading(false); }
  };

  const handleReturnRequest = async () => {
    if (!selectedRental) return;
    try {
      setActionLoading(true);
      await rentalService.requestReturn(selectedRental.id);
      toast.success('Return request submitted!');
      setShowReturnModal(false);
      fetchRentals();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setActionLoading(false); }
  };

  const handleExtend = async (data) => {
    if (!selectedRental) return;
    try {
      setActionLoading(true);
      await rentalService.extendRental(selectedRental.id, { extension_months: parseInt(data.extension_months) });
      toast.success(`Rental extended by ${data.extension_months} month(s)!`);
      setShowExtendModal(false);
      reset();
      fetchRentals();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setActionLoading(false); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="page-container">
      <h1 className="section-header text-3xl mb-8">Active Rentals</h1>

      {rentals.length === 0 ? (
        <EmptyState icon={CubeIcon} title="No active rentals" description="You don't have any active rentals at the moment." action={<a href="/products" className="btn-primary btn-sm">Browse Products</a>} />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rentals.map((rental) => {
              const days = daysRemaining(rental.extended_end_date || rental.end_date);
              return (
                <div key={rental.id} className="glass-card p-5 space-y-4">
                  <div className="flex gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden bg-dark-800 flex-shrink-0">
                      <img src={rental.product_image || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'} alt={rental.product_name} className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'; }} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-primary-400 font-medium">{rental.brand}</p>
                      <h3 className="font-semibold text-dark-100 truncate">{rental.product_name}</h3>
                      <div className="flex items-center gap-2 mt-1">
                        <span className={`badge text-xs ${RENTAL_STATUSES[rental.status]?.color}`}>{RENTAL_STATUSES[rental.status]?.label}</span>
                        <span className={`text-xs font-medium ${days <= 7 ? 'text-danger-400' : days <= 30 ? 'text-warning-500' : 'text-dark-500'}`}>
                          {days > 0 ? `${days} days left` : 'Overdue'}
                        </span>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="font-bold text-dark-50">{formatCurrency(rental.monthly_rent)}<span className="text-xs text-dark-500 font-normal">/mo</span></p>
                    </div>
                  </div>

                  {/* Dates */}
                  <div className="grid grid-cols-2 gap-3 py-3 border-y border-dark-800/60 text-xs">
                    <div>
                      <p className="text-dark-600 mb-0.5 flex items-center gap-1"><CalendarDaysIcon className="w-3 h-3" /> Start</p>
                      <p className="text-dark-300">{formatDate(rental.start_date)}</p>
                    </div>
                    <div>
                      <p className="text-dark-600 mb-0.5 flex items-center gap-1"><CalendarDaysIcon className="w-3 h-3" /> End</p>
                      <p className="text-dark-300">{formatDate(rental.extended_end_date || rental.end_date)}</p>
                      {rental.extended_end_date && <p className="text-success-400 text-xs">Extended ✓</p>}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex gap-2">
                    <button
                      onClick={() => { setSelectedRental(rental); setShowExtendModal(true); }}
                      className="btn-secondary btn-sm flex-1 justify-center gap-1.5 text-xs"
                    >
                      <ArrowPathIcon className="w-3.5 h-3.5" /> Extend
                    </button>
                    <button
                      onClick={() => { setSelectedRental(rental); setShowReturnModal(true); }}
                      className="btn-danger btn-sm flex-1 justify-center text-xs"
                      disabled={rental.status === 'return_requested'}
                    >
                      {rental.status === 'return_requested' ? 'Return Pending' : 'Request Return'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
          <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
        </>
      )}

      {/* Return Modal */}
      <Modal isOpen={showReturnModal} onClose={() => setShowReturnModal(false)} title="Request Return">
        <p className="text-dark-400 mb-6">Are you sure you want to request an early return for <strong className="text-dark-200">{selectedRental?.product_name}</strong>?</p>
        <p className="text-dark-500 text-sm mb-6">Our team will contact you to arrange pickup. Your deposit will be refunded after inspection.</p>
        <div className="flex gap-3">
          <button onClick={() => setShowReturnModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
          <button onClick={handleReturnRequest} disabled={actionLoading} className="btn-danger flex-1 justify-center">
            {actionLoading ? 'Submitting…' : 'Confirm Return Request'}
          </button>
        </div>
      </Modal>

      {/* Extend Modal */}
      <Modal isOpen={showExtendModal} onClose={() => { setShowExtendModal(false); reset(); }} title="Extend Rental">
        <p className="text-dark-400 mb-5">Extend <strong className="text-dark-200">{selectedRental?.product_name}</strong>?</p>
        <form onSubmit={handleSubmit(handleExtend)} className="space-y-4">
          <div>
            <label className="label">Extension Duration (months)</label>
            <select {...register('extension_months', { required: 'Required' })} className="input">
              {[1, 2, 3, 6, 9, 12].map((m) => <option key={m} value={m}>{m} month{m > 1 ? 's' : ''} (+{formatCurrency((selectedRental?.monthly_rent || 0) * m)})</option>)}
            </select>
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => { setShowExtendModal(false); reset(); }} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={actionLoading} className="btn-primary flex-1 justify-center">
              {actionLoading ? 'Processing…' : 'Confirm Extension'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
