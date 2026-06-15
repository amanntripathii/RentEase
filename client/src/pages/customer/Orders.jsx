import { useEffect, useState } from 'react';
import { orderService } from '../../services/index';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { EmptyState, PageLoader } from '../../components/common/StateComponents';
import Pagination from '../../components/common/Pagination';
import { ShoppingBagIcon } from '@heroicons/react/24/outline';

export default function CustomerOrders() {
  const [orders, setOrders] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = 'Order History — RentEase';
    orderService.getOrders({ page, limit: 10 })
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
      <h1 className="section-header text-3xl mb-8">Order History</h1>

      {orders.length === 0 ? (
        <EmptyState icon={ShoppingBagIcon} title="No order history" description="You haven't placed any orders yet." />
      ) : (
        <>
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="glass-card overflow-hidden border border-dark-700">
                <div className="bg-dark-800/50 p-4 border-b border-dark-700 flex flex-wrap gap-4 items-center justify-between">
                  <div className="flex gap-8">
                    <div>
                      <p className="text-xs text-dark-400 uppercase tracking-wider mb-1">Order Placed</p>
                      <p className="text-sm text-dark-100 font-medium">{formatDate(order.created_at)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-dark-400 uppercase tracking-wider mb-1">Total</p>
                      <p className="text-sm text-dark-100 font-medium">{formatCurrency(order.grand_total)}</p>
                    </div>
                    <div>
                      <p className="text-xs text-dark-400 uppercase tracking-wider mb-1">Order #</p>
                      <p className="text-sm text-dark-100 font-medium">{order.id.slice(0, 8).toUpperCase()}</p>
                    </div>
                  </div>
                  <div>
                    <span className={`badge ${order.status === 'confirmed' ? 'badge-confirmed' : order.status === 'cancelled' ? 'badge-cancelled' : 'bg-dark-700 text-dark-300'}`}>
                      {order.status === 'confirmed' ? 'Order Confirmed' : order.status}
                    </span>
                  </div>
                </div>
                
                <div className="p-4">
                  <h3 className="text-sm font-medium text-dark-200 mb-4">Items in this order:</h3>
                  <div className="space-y-4">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex gap-4">
                        <img 
                          src={item.product_image || 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=200'} 
                          alt={item.product_name} 
                          className="w-16 h-16 rounded-lg object-cover bg-dark-800 flex-shrink-0 border border-dark-700"
                        />
                        <div>
                          <p className="font-medium text-dark-100 text-sm">{item.product_name}</p>
                          <p className="text-xs text-dark-400 mt-1">
                            Qty: {item.quantity} × {formatCurrency(item.monthly_rent)}/mo for {item.rental_duration_months} months
                          </p>
                          <p className="text-xs text-dark-400 mt-0.5">
                            Security Deposit: {formatCurrency(item.security_deposit)}
                          </p>
                          {item.status && (
                            <p className="text-xs mt-1.5 font-medium flex items-center gap-1.5">
                              <span className={`w-2 h-2 rounded-full ${
                                item.status === 'active' ? 'bg-success-500' :
                                item.status === 'confirmed' ? 'bg-primary-500' :
                                item.status === 'cancelled' ? 'bg-danger-500' :
                                'bg-warning-500'
                              }`}></span>
                              <span className={`capitalize ${
                                item.status === 'active' ? 'text-success-400' :
                                item.status === 'confirmed' ? 'text-primary-400' :
                                item.status === 'cancelled' ? 'text-danger-400' :
                                'text-warning-400'
                              }`}>{item.status}</span>
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="mt-6">
            <Pagination currentPage={page} totalPages={pagination.totalPages || 1} onPageChange={setPage} />
          </div>
        </>
      )}
    </div>
  );
}
