import { useEffect, useState } from 'react';
import { adminService } from '../../services/index';
import { formatDate, getErrorMessage } from '../../utils/formatters';
import { EmptyState, PageLoader } from '../../components/common/StateComponents';
import Pagination from '../../components/common/Pagination';
import SearchBar from '../../components/product/SearchBar';
import toast from 'react-hot-toast';
import { getInitials } from '../../utils/formatters';

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');

  useEffect(() => {
    document.title = 'Users — Admin';
    fetchUsers();
  }, [page, search]);

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const res = await adminService.getUsers({ page, limit: 20, search: search || undefined });
      setUsers(res.data.data.users || []);
      setPagination(res.data.data.pagination || {});
    } catch { setUsers([]); }
    finally { setLoading(false); }
  };

  const toggleUser = async (user) => {
    try {
      await adminService.updateUser(user.id, { is_active: !user.is_active });
      toast.success(`User ${user.is_active ? 'disabled' : 'enabled'}`);
      fetchUsers();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="page-container">
      <h1 className="section-header text-2xl mb-6">Users Management</h1>
      <div className="mb-5">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search users…" />
      </div>

      {loading ? <PageLoader /> : users.length === 0 ? (
        <EmptyState title="No users found" />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="w-full">
              <thead className="table-header">
                <tr>
                  {['User', 'Email', 'Phone', 'Joined', 'Status', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {users.map((u) => (
                  <tr key={u.id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-primary-800 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
                          {getInitials(u.name)}
                        </div>
                        <p className="text-dark-100 text-sm font-medium">{u.name}</p>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-dark-400 text-sm">{u.email}</td>
                    <td className="px-4 py-3 text-dark-500 text-sm">{u.phone || '—'}</td>
                    <td className="px-4 py-3 text-dark-500 text-xs">{formatDate(u.created_at)}</td>
                    <td className="px-4 py-3">
                      <span className={`badge text-xs ${u.is_active ? 'badge-active' : 'badge-cancelled'}`}>
                        {u.is_active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        onClick={() => toggleUser(u)}
                        className={`btn-sm text-xs ${u.is_active ? 'btn-danger' : 'btn-secondary'}`}
                      >
                        {u.is_active ? 'Disable' : 'Enable'}
                      </button>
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
