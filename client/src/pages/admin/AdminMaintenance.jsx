import { useEffect, useState } from 'react';
import { adminService } from '../../services/index';
import { formatDateTime, getErrorMessage } from '../../utils/formatters';
import { MAINTENANCE_STATUSES } from '../../utils/constants';
import { EmptyState, PageLoader } from '../../components/common/StateComponents';
import Modal from '../../components/common/Modal';
import { useForm } from 'react-hook-form';
import toast from 'react-hot-toast';

export default function AdminMaintenance() {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('');
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const { register, handleSubmit, reset } = useForm();

  useEffect(() => {
    document.title = 'Maintenance — Admin';
    fetchTickets();
  }, [statusFilter]);

  const fetchTickets = async () => {
    try {
      setLoading(true);
      const res = await adminService.getMaintenanceTickets({ status: statusFilter || undefined, limit: 50 });
      setTickets(res.data.data.tickets || []);
    } catch { setTickets([]); }
    finally { setLoading(false); }
  };

  const openResolve = (ticket) => {
    setSelected(ticket);
    reset({ status: 'resolved', admin_response: ticket.admin_response || '' });
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      await adminService.updateMaintenanceTicket(selected.id, data);
      toast.success('Ticket updated!');
      setShowModal(false);
      fetchTickets();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSubmitting(false); }
  };

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="section-header text-2xl">Maintenance Management</h1>
        <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="input w-full sm:w-44 text-sm">
          <option value="">All</option>
          {Object.entries(MAINTENANCE_STATUSES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
        </select>
      </div>

      {loading ? <PageLoader /> : tickets.length === 0 ? (
        <EmptyState title="No maintenance tickets" />
      ) : (
        <div className="space-y-4">
          {tickets.map((ticket) => (
            <div key={ticket.id} className="glass-card p-5">
              <div className="flex items-start justify-between gap-3 mb-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={`badge text-xs ${MAINTENANCE_STATUSES[ticket.status]?.color}`}>{MAINTENANCE_STATUSES[ticket.status]?.label}</span>
                    <span className="text-dark-600 text-xs">{formatDateTime(ticket.created_at)}</span>
                  </div>
                  <h3 className="font-semibold text-dark-100">{ticket.title}</h3>
                  <p className="text-dark-500 text-xs">{ticket.user_name} ({ticket.user_email}) • {ticket.product_name}</p>
                </div>
                {ticket.status !== 'resolved' && (
                  <button onClick={() => openResolve(ticket)} className="btn-primary btn-sm text-xs flex-shrink-0">Respond</button>
                )}
              </div>
              <p className="text-dark-400 text-sm mb-3">{ticket.description}</p>
              {ticket.admin_response && (
                <div className="bg-success-500/5 border border-success-500/20 rounded-lg p-3">
                  <p className="text-xs text-success-400 font-medium mb-1">Admin Response:</p>
                  <p className="text-dark-300 text-sm">{ticket.admin_response}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Respond to Ticket">
        {selected && (
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="glass-card-light p-4 rounded-xl">
              <p className="font-medium text-dark-200">{selected.title}</p>
              <p className="text-dark-400 text-sm mt-1">{selected.description}</p>
            </div>
            <div>
              <label className="label">Status</label>
              <select {...register('status')} className="input">
                <option value="in_progress">In Progress</option>
                <option value="resolved">Resolved</option>
              </select>
            </div>
            <div>
              <label className="label">Admin Response</label>
              <textarea {...register('admin_response', { required: 'Response required' })} rows={4} className="input resize-none" placeholder="Describe how the issue was handled…" />
            </div>
            <div className="flex gap-3">
              <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
              <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center">{submitting ? 'Saving…' : 'Submit Response'}</button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}
