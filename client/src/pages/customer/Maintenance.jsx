import { useEffect, useState } from 'react';
import { maintenanceService, rentalService } from '../../services/index';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';
import { MAINTENANCE_STATUSES } from '../../utils/constants';
import { EmptyState, PageLoader } from '../../components/common/StateComponents';
import Modal from '../../components/common/Modal';
import { WrenchScrewdriverIcon, PlusIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';

export default function Maintenance() {
  const [tickets, setTickets] = useState([]);
  const [rentals, setRentals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset, formState: { errors } } = useForm();

  useEffect(() => {
    document.title = 'Maintenance — RentEase';
    Promise.all([
      maintenanceService.getTickets(),
      rentalService.getRentals({ status: 'active', limit: 50 }),
    ])
      .then(([t, r]) => {
        setTickets(t.data.data.tickets || []);
        setRentals(r.data.data.rentals || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      const res = await maintenanceService.createTicket(data);
      setTickets((prev) => [res.data.data.ticket, ...prev]);
      toast.success('Maintenance ticket raised!');
      setShowModal(false);
      reset();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSubmitting(false); }
  };

  if (loading) return <PageLoader />;

  return (
    <div className="page-container">
      <div className="flex items-center justify-between mb-8">
        <h1 className="section-header text-3xl">Maintenance Requests</h1>
        <button onClick={() => setShowModal(true)} disabled={rentals.length === 0} className="btn-primary gap-2" title={rentals.length === 0 ? 'You need an active rental first' : ''}>
          <PlusIcon className="w-4 h-4" /> Raise Ticket
        </button>
      </div>

      {tickets.length === 0 ? (
        <EmptyState icon={WrenchScrewdriverIcon} title="No maintenance tickets" description="Raise a ticket if you have any issue with a rented item." />
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="glass-card p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div>
                  <h3 className="font-semibold text-dark-100">{ticket.title}</h3>
                  <p className="text-dark-500 text-xs mt-0.5">{ticket.product_name} • {formatDateTime(ticket.created_at)}</p>
                </div>
                <span className={`badge text-xs flex-shrink-0 ${MAINTENANCE_STATUSES[ticket.status]?.color}`}>
                  {MAINTENANCE_STATUSES[ticket.status]?.label}
                </span>
              </div>
              <p className="text-dark-400 text-sm mb-3">{ticket.description}</p>
              {ticket.admin_response && (
                <div className="bg-primary-500/5 border border-primary-500/20 rounded-lg p-3">
                  <p className="text-xs text-primary-400 font-medium mb-1">Admin Response:</p>
                  <p className="text-dark-300 text-sm">{ticket.admin_response}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Raise Ticket Modal */}
      <Modal isOpen={showModal} onClose={() => { setShowModal(false); reset(); }} title="Raise Maintenance Ticket">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label className="label">Rental</label>
            <select {...register('rental_id', { required: 'Please select a rental' })} className={`input ${errors.rental_id ? 'input-error' : ''}`}>
              <option value="">Select rental…</option>
              {rentals.map((r) => (
                <option key={r.id} value={r.id}>{r.product_name}</option>
              ))}
            </select>
            {errors.rental_id && <p className="text-danger-400 text-xs mt-1">{errors.rental_id.message}</p>}
          </div>
          <div>
            <label className="label">Issue Title</label>
            <input {...register('title', { required: 'Required', maxLength: { value: 255, message: 'Too long' } })} className={`input ${errors.title ? 'input-error' : ''}`} placeholder="Brief issue description" />
            {errors.title && <p className="text-danger-400 text-xs mt-1">{errors.title.message}</p>}
          </div>
          <div>
            <label className="label">Description</label>
            <textarea {...register('description', { required: 'Required', minLength: { value: 10, message: 'At least 10 characters' } })} rows={4} className={`input resize-none ${errors.description ? 'input-error' : ''}`} placeholder="Describe the issue in detail…" />
            {errors.description && <p className="text-danger-400 text-xs mt-1">{errors.description.message}</p>}
          </div>
          <div className="flex gap-3">
            <button type="button" onClick={() => { setShowModal(false); reset(); }} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center">
              {submitting ? 'Submitting…' : 'Submit Ticket'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
