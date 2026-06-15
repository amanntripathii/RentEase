import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productService } from '../../services/product.service';
import ProductCard from '../../components/product/ProductCard';
import FilterSidebar from '../../components/product/FilterSidebar';
import SearchBar from '../../components/product/SearchBar';
import Pagination from '../../components/common/Pagination';
import { SkeletonCard } from '../../components/common/Skeleton';
import { EmptyState } from '../../components/common/StateComponents';
import { AdjustmentsHorizontalIcon, Squares2X2Icon, ListBulletIcon } from '@heroicons/react/24/outline';
import { debounce } from '../../utils/formatters';

export default function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [gridView, setGridView] = useState(true);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [filters, setFilters] = useState({
    search: searchParams.get('search') || '',
    category: searchParams.get('category') || '',
    subcategory: searchParams.get('subcategory') || '',
    brand: searchParams.get('brand') || '',
    minRent: searchParams.get('minRent') || '',
    maxRent: searchParams.get('maxRent') || '',
    available: searchParams.get('available') || '',
    sortBy: searchParams.get('sortBy') || 'created_at',
    sortOrder: searchParams.get('sortOrder') || 'DESC',
  });
  const [page, setPage] = useState(parseInt(searchParams.get('page') || '1'));

  useEffect(() => { document.title = 'Products — RentEase'; }, []);

  const fetchProducts = useCallback(
    debounce(async (currentFilters, currentPage) => {
      setLoading(true);
      try {
        const params = { ...currentFilters, page: currentPage, limit: 12 };
        // Remove empty params
        Object.keys(params).forEach((k) => { if (!params[k]) delete params[k]; });
        const res = await productService.getAll(params);
        setProducts(res.data.data.products || []);
        setPagination(res.data.data.pagination || {});
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    }, 400),
    []
  );

  useEffect(() => {
    fetchProducts(filters, page);
    // Update URL
    const params = {};
    Object.entries({ ...filters, page }).forEach(([k, v]) => { if (v) params[k] = v; });
    setSearchParams(params, { replace: true });
  }, [filters, page]);

  const handleFilterChange = (newFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleReset = () => {
    setFilters({ search: '', category: '', subcategory: '', brand: '', minRent: '', maxRent: '', available: '', sortBy: 'created_at', sortOrder: 'DESC' });
    setPage(1);
  };

  return (
    <div className="page-container">
      <div className="mb-6">
        <h1 className="section-header text-3xl mb-2">Products</h1>
        <p className="text-dark-500 text-sm">{pagination.total > 0 ? `${pagination.total} products found` : 'Explore our collection'}</p>
      </div>

      {/* Search bar */}
      <div className="mb-6">
        <SearchBar value={filters.search} onChange={(v) => handleFilterChange({ ...filters, search: v })} />
      </div>

      <div className="flex gap-6">
        {/* Sidebar — desktop */}
        <aside className="hidden lg:block w-72 flex-shrink-0">
          <FilterSidebar filters={filters} onChange={handleFilterChange} onReset={handleReset} />
        </aside>

        {/* Main content */}
        <div className="flex-1 min-w-0">
          {/* Toolbar */}
          <div className="flex items-center justify-between mb-5">
            <button
              onClick={() => setShowMobileFilters(true)}
              className="lg:hidden btn-secondary btn-sm gap-2 text-sm"
            >
              <AdjustmentsHorizontalIcon className="w-4 h-4" /> Filters
            </button>
            <div className="flex items-center gap-2 ml-auto">
              <button onClick={() => setGridView(true)} className={`p-2 rounded-lg transition-all ${gridView ? 'bg-primary-600/20 text-primary-400' : 'text-dark-500 hover:bg-dark-800'}`}>
                <Squares2X2Icon className="w-5 h-5" />
              </button>
              <button onClick={() => setGridView(false)} className={`p-2 rounded-lg transition-all ${!gridView ? 'bg-primary-600/20 text-primary-400' : 'text-dark-500 hover:bg-dark-800'}`}>
                <ListBulletIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Products grid */}
          {loading ? (
            <div className={`grid gap-5 ${gridView ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
              {Array.from({ length: 9 }).map((_, i) => <SkeletonCard key={i} />)}
            </div>
          ) : products.length === 0 ? (
            <EmptyState
              title="No products found"
              description="Try adjusting your filters or search term."
              action={<button onClick={handleReset} className="btn-primary btn-sm">Clear Filters</button>}
            />
          ) : (
            <>
              <div className={`grid gap-5 ${gridView ? 'grid-cols-1 sm:grid-cols-2 xl:grid-cols-3' : 'grid-cols-1'}`}>
                {products.map((product) => <ProductCard key={product.id} product={product} />)}
              </div>
              <Pagination currentPage={page} totalPages={pagination.totalPages} onPageChange={setPage} />
            </>
          )}
        </div>
      </div>

      {/* Mobile filter drawer */}
      {showMobileFilters && (
        <div className="fixed inset-0 z-50 flex">
          <div className="absolute inset-0 bg-dark-950/80" onClick={() => setShowMobileFilters(false)} />
          <div className="relative ml-auto w-80 h-full bg-dark-900 border-l border-dark-700/60 p-5 overflow-y-auto animate-slide-down">
            <FilterSidebar filters={filters} onChange={(f) => { handleFilterChange(f); }} onReset={handleReset} isMobile onClose={() => setShowMobileFilters(false)} />
          </div>
        </div>
      )}
    </div>
  );
}
