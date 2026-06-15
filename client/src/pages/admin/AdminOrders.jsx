import { useEffect, useState } from 'react';
import { adminService } from '../../services/index';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EmptyState, PageLoader } from '../../components/common/StateComponents';
import Pagination from '../../components/common/Pagination';

export default function AdminOrders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = 'Orders — Admin';
    adminService.getOrders({ page, limit: 20 })
      .then((res) => {
        setOrders(res.data.data.orders || []);
        setPagination(res.data.data.pagination || {});
      })
      .catch(() => setOrders([]))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <PageLoader />;

  return (
    <div className="page-container">
      <h1 className="section-header text-2xl mb-6">Orders Management</h1>
      {orders.length === 0 ? (
        <EmptyState title="No orders yet" />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="w-full">
              <thead className="table-header">
                <tr>
                  {['Order ID', 'Customer', 'Items', 'Total Rent', 'Deposit', 'Grand Total', 'Delivery Date', 'Status'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id} className="table-row">
                    <td className="px-4 py-3 font-mono text-xs text-dark-500">#{o.id.slice(0, 8).toUpperCase()}</td>
                    <td className="px-4 py-3">
                      <p className="text-dark-100 text-sm">{o.user_name}</p>
                      <p className="text-dark-600 text-xs">{o.user_email}</p>
                    </td>
                    <td className="px-4 py-3 text-dark-400 text-sm">{o.items?.length || 0} item(s)</td>
                    <td className="px-4 py-3 text-dark-300 text-sm">{formatCurrency(o.total_rent)}</td>
                    <td className="px-4 py-3 text-dark-400 text-sm">{formatCurrency(o.total_deposit)}</td>
                    <td className="px-4 py-3 font-bold text-dark-100 text-sm">{formatCurrency(o.grand_total)}</td>
                    <td className="px-4 py-3 text-dark-400 text-sm">{formatDate(o.delivery_date)}</td>
                    <td className="px-4 py-3"><span className="badge badge-confirmed text-xs capitalize">{o.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination currentPage={page} totalPages={pagination.totalPages || 1} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
