import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { adminService } from '../../services/index';
import { formatCurrency, formatDate, getErrorMessage } from '../../utils/formatters';
import { EmptyState, PageLoader } from '../../components/common/StateComponents';
import Modal from '../../components/common/Modal';
import Pagination from '../../components/common/Pagination';
import SearchBar from '../../components/product/SearchBar';
import { PlusIcon, PencilSquareIcon, TrashIcon, PhotoIcon } from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useForm } from 'react-hook-form';
import { CATEGORIES } from '../../utils/constants';

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({});
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('');

  const { register, handleSubmit, reset, setValue, watch, formState: { errors } } = useForm();
  const watchedCategory = watch('category');

  useEffect(() => {
    document.title = 'Products Management — Admin';
    fetchProducts();
  }, [page, search]);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await adminService.getProducts({ page, limit: 12, search: search || undefined });
      setProducts(res.data.data.products || []);
      setPagination(res.data.data.pagination || {});
    } catch { setProducts([]); }
    finally { setLoading(false); }
  };

  const openCreate = () => { setEditing(null); reset(); setShowModal(true); };
  const openEdit = (p) => {
    setEditing(p);
    Object.entries(p).forEach(([k, v]) => setValue(k, v));
    setShowModal(true);
  };

  const onSubmit = async (data) => {
    try {
      setSubmitting(true);
      const formData = new FormData();
      Object.entries(data).forEach(([k, v]) => { if (v !== undefined && v !== null && k !== 'image') formData.append(k, v); });
      if (data.image?.[0]) formData.append('image', data.image[0]);

      if (editing) {
        await adminService.updateProduct(editing.id, formData);
        toast.success('Product updated!');
      } else {
        await adminService.createProduct(formData);
        toast.success('Product created!');
      }
      setShowModal(false);
      fetchProducts();
    } catch (err) { toast.error(getErrorMessage(err)); }
    finally { setSubmitting(false); }
  };

  const handleDelete = async (p) => {
    if (!window.confirm(`Delete "${p.name}"?`)) return;
    try {
      await adminService.deleteProduct(p.id);
      toast.success('Product deleted');
      fetchProducts();
    } catch (err) { toast.error(getErrorMessage(err)); }
  };

  return (
    <div className="page-container">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <h1 className="section-header text-2xl">Products Management</h1>
        <button onClick={openCreate} className="btn-primary gap-2 btn-sm"><PlusIcon className="w-4 h-4" />Add Product</button>
      </div>

      <div className="mb-5">
        <SearchBar value={search} onChange={(v) => { setSearch(v); setPage(1); }} placeholder="Search products…" />
      </div>

      {loading ? <PageLoader /> : products.length === 0 ? (
        <EmptyState title="No products" />
      ) : (
        <>
          <div className="table-wrapper">
            <table className="w-full">
              <thead className="table-header">
                <tr>
                  {['Product', 'Category', 'Monthly Rent', 'Deposit', 'Stock', 'Condition', 'Actions'].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs font-semibold text-dark-400 uppercase tracking-wider">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p.id} className="table-row">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-lg overflow-hidden bg-dark-800 flex-shrink-0">
                          <img src={p.image_url} alt={p.name} className="w-full h-full object-cover" onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1555041469-a586c61ea9bc?w=100'; }} />
                        </div>
                        <div>
                          <p className="text-dark-100 text-sm font-medium max-w-[140px] truncate">{p.name}</p>
                          <p className="text-dark-600 text-xs">{p.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-dark-400 text-xs capitalize">{p.subcategory?.replace(/_/g, ' ')}</td>
                    <td className="px-4 py-3 text-dark-200 text-sm font-medium">{formatCurrency(p.monthly_rent)}</td>
                    <td className="px-4 py-3 text-dark-400 text-sm">{formatCurrency(p.security_deposit)}</td>
                    <td className="px-4 py-3">
                      <span className={`text-sm font-medium ${p.quantity_available === 0 ? 'text-danger-400' : p.quantity_available <= 2 ? 'text-warning-500' : 'text-success-400'}`}>
                        {p.quantity_available}/{p.quantity_total}
                      </span>
                    </td>
                    <td className="px-4 py-3"><span className="badge badge-confirmed text-xs capitalize">{p.condition}</span></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <button onClick={() => openEdit(p)} className="p-1.5 rounded hover:bg-dark-700 text-dark-400 hover:text-primary-400 transition-all"><PencilSquareIcon className="w-4 h-4" /></button>
                        <button onClick={() => handleDelete(p)} className="p-1.5 rounded hover:bg-dark-700 text-dark-400 hover:text-danger-400 transition-all"><TrashIcon className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Pagination currentPage={page} totalPages={pagination.totalPages || 1} onPageChange={setPage} />
        </>
      )}

      {/* Create/Edit Modal */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title={editing ? 'Edit Product' : 'Add Product'} size="lg">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="col-span-2">
              <label className="label">Product Name</label>
              <input {...register('name', { required: 'Required' })} className={`input ${errors.name ? 'input-error' : ''}`} />
            </div>
            <div>
              <label className="label">Category</label>
              <select {...register('category', { required: 'Required' })} className="input">
                <option value="">Select…</option>
                {Object.entries(CATEGORIES).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Subcategory</label>
              <select {...register('subcategory', { required: 'Required' })} className="input">
                <option value="">Select…</option>
                {watchedCategory && CATEGORIES[watchedCategory]?.subcategories.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Brand</label>
              <input {...register('brand')} className="input" />
            </div>
            <div>
              <label className="label">Condition</label>
              <select {...register('condition')} className="input">
                {['new', 'excellent', 'good', 'fair'].map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Monthly Rent (₹)</label>
              <input type="number" {...register('monthly_rent', { required: 'Required', min: 1 })} className="input" />
            </div>
            <div>
              <label className="label">Security Deposit (₹)</label>
              <input type="number" {...register('security_deposit', { required: 'Required', min: 0 })} className="input" />
            </div>
            <div>
              <label className="label">Total Quantity</label>
              <input type="number" {...register('quantity_total', { required: 'Required', min: 1 })} className="input" />
            </div>
            <div>
              <label className="label">Available Quantity</label>
              <input type="number" {...register('quantity_available', { required: 'Required', min: 0 })} className="input" />
            </div>
            <div className="col-span-2">
              <label className="label">Dimensions</label>
              <input {...register('dimensions')} className="input" placeholder="e.g. 200cm x 90cm x 85cm" />
            </div>
            <div className="col-span-2">
              <label className="label">Description</label>
              <textarea {...register('description')} rows={3} className="input resize-none" />
            </div>
            <div className="col-span-2">
              <label className="label flex items-center gap-2"><PhotoIcon className="w-4 h-4 text-primary-400" />Product Image</label>
              <input type="file" {...register('image')} accept="image/*" className="input py-2 text-sm file:mr-3 file:py-1 file:px-3 file:rounded-lg file:border-0 file:bg-primary-600/20 file:text-primary-400 file:text-sm cursor-pointer" />
              {editing?.image_url && <img src={editing.image_url} alt="current" className="w-16 h-16 rounded-lg object-cover mt-2" />}
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <button type="button" onClick={() => setShowModal(false)} className="btn-secondary flex-1 justify-center">Cancel</button>
            <button type="submit" disabled={submitting} className="btn-primary flex-1 justify-center">
              {submitting ? 'Saving…' : editing ? 'Update Product' : 'Create Product'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
