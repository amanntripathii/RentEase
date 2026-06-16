import { useEffect, useState } from 'react';
import { adminService } from '../../services/index';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';
import { RENTAL_STATUSES } from '../../utils/constants';
import { EmptyState, PageLoader } from '../../components/common/StateComponents';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

const TRANSITIONS = {
  pending: ['confirmed', 'cancelled'],
  confirmed: ['active', 'cancelled'],
  active: ['return_requested', 'completed'],
  return_requested: ['returned', 'active'],
  returned: ['completed'],
};

export default function AdminRentals() {
  const [rentals, setRentals] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset, watch } = useForm();
  const watchStatus = watch('status');

  useEffect(() => {
    document.title = 'Rentals — Admin';
    fetchRentals();
  }, [page, statusFilter]);

  const fetchRentals = async () => {
    try {
      setLoading(true);
      const res = await adminService.getRentals({ page, limit: 15, status: statusFilter || undefined });
      setRentals(res.data.data.rentals || []);
      setPagination(res.data.data.pagination || {});
    } catch { setRentals([]); }
    finally { setLoading(false); }
  };

  const openUpdate = (rental) => {
    setSelected(rental);
    reset({ status: '', damage_notes: '', damage_deduction: '', admin_notes: '' });
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      await adminService.updateRental(selected.id, data);
      toast.success('Rental updated!');
      setShowModal(false);
      fetchRentals();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="section-header text-2xl">Rentals Management</h1>
        <select value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }} className="input w-full sm:w-48 text-sm">
          <option value="">All Statuses</option>
          {Object.entries(RENTAL_STATUSES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {loading ? <PageLoader /> : rentals.length === 0 ? (
        <EmptyState title="No rentals found" />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="w-full">
              <thead className="table-header">
                <tr>
                  {['Customer', 'Product', 'Duration', 'Monthly Rent', 'Dates', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rentals.map((r) => (
                  <tr key={r.id} className="table-row">
                    <td className="px-4 py-3">
                      <p className="text-dark-100 text-sm font-medium">{r.user_name}</p>
                      <p className="text-dark-600 text-xs">{r.user_email}</p>
                    </td>
                    <td className="px-4 py-3 text-dark-300 text-sm max-w-[140px] truncate">{r.product_name}</td>
                    <td className="px-4 py-3 text-dark-400 text-sm">{r.rental_duration_months}mo</td>
                    <td className="px-4 py-3 text-dark-200 text-sm font-medium">{formatCurrency(r.monthly_rent)}</td>
                    <td className="px-4 py-3 text-dark-500 text-xs">
                      <div>{formatDate(r.start_date)}</div>
                      <div>→ {formatDate(r.extended_end_date || r.end_date)}</div>
                    </td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${RENTAL_STATUSES[r.status]?.color}`}>{RENTAL_STATUSES[r.status]?.label}</span>
                    </td>
                    <td className="px-4 py-3">
                      {TRANSITIONS[r.status]?.length > 0 && (
                        <button onClick={() => openUpdate(r)} className="btn-secondary btn-sm text-xs">Update</button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination currentPage={page} totalPages={pagination.totalPages || 1} onPageChange={setPage} />
        </>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Update Rental Status">
        {selected && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="glass-card-light p-4 rounded-xl text-sm">
              <p className="text-dark-300 font-medium">{selected.product_name}</p>
              <p className="text-dark-500 text-xs">{selected.user_name} • Current: <span className={`${RENTAL_STATUSES[selected.status]?.color.replace('badge-', 'text-')}`}>{RENTAL_STATUSES[selected.status]?.label}</span></p>
            </div>
            <div>
              <label className="label">New Status</label>
              <select {...register('status', { required: 'Required' })} className="input">
                <option value="">Select new status…</option>
                {TRANSITIONS[selected.status]?.map((s) => <option key={s} value={s}>{RENTAL_STATUSES[s]?.label}</option>)}
              </select>
            </div>
            {(watchStatus === 'damaged') && (
              <>
                <div>
                  <label className="label">Damage Notes</label>
                  <textarea {...register('damage_notes')} rows={3} className="input resize-none" placeholder="Describe the damage…" />
                </div>
                <div>
                  <label className="label">Damage Deduction (₹)</label>
                  <input type="number" {...register('damage_deduction')} className="input" placeholder="0" min="0" />
                </div>
              </>
            )}
            <div>
              <label className="label">Admin Notes (optional)</label>
              <textarea {...register('admin_notes')} rows={2} className="input resize-none" placeholder="Internal notes…" />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center">{submitting ? 'Updating…' : 'Update Status'}</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
