import { useEffect, useState } from 'react';
import { rentalService } from '../../services/index';
import { formatCurrency, formatDate } from '../../utils/formatters';
import { RENTAL_STATUSES } from '../../utils/constants';
import { EmptyState, PageLoader } from '../../components/common/StateComponents';
import Pagination from '../../components/common/Pagination';
import { ClockIcon } from '@heroicons/react/24/outline';

export default function RentalHistory() {
  const [rentals, setRentals] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  useEffect(() => {
    document.title = 'Rental History — RentEase';
    rentalService.getRentals({ page, limit: 10 })
      .then((res) => {
        setRentals(res.data.data.rentals || []);
        setPagination(res.data.data.pagination || {});
      })
      .catch(() => setRentals([]))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <PageLoader />;

  return (
    <div className="page-container">
      <h1 className="section-header text-3xl mb-8">Rental History</h1>

      {rentals.length === 0 ? (
        <EmptyState icon={ClockIcon} title="No rental history" description="Your completed and past rentals will appear here." />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="w-full">
              <thead className="table-header">
                <tr>
                  {['Product', 'Duration', 'Monthly Rent', 'Start', 'End', 'Status'].map((h) => (
                    <th key={h} className="px-5 py-3.5 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rentals.map((rental) => (
                  <tr key={rental.id} className="table-row">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-dark-800 flex-shrink-0">
                          <img src={rental.product_image} alt={rental.product_name} className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100'; }} />
                        </div>
                        <div>
                          <p className="text-dark-100 font-medium text-sm truncate max-w-[160px]">{rental.product_name}</p>
                          <p className="text-dark-600 text-xs">{rental.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-4 text-dark-400 text-sm">{rental.rental_duration_months + (rental.extension_months || 0)} mo</td>
                    <td className="px-5 py-4 text-dark-200 text-sm font-medium">{formatCurrency(rental.monthly_rent)}</td>
                    <td className="px-5 py-4 text-dark-400 text-sm">{formatDate(rental.start_date)}</td>
                    <td className="px-5 py-4 text-dark-400 text-sm">{formatDate(rental.extended_end_date || rental.end_date)}</td>
                    <td className="px-5 py-4">
                      <span className={`badge text-xs ${RENTAL_STATUSES[rental.status]?.color}`}>
                        {RENTAL_STATUSES[rental.status]?.label}
                      </span>
                    </td>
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
