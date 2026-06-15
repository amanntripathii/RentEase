import { CATEGORIES, SORT_OPTIONS } from '../../utils/constants';
import { XMarkIcon, AdjustmentsHorizontalIcon } from '@heroicons/react/24/outline';
import { useState } from 'react';

export default function FilterSidebar({ filters, onChange, onReset, isMobile = false, onClose }) {
  const [expanded, setExpanded] = useState({ category: true, price: true, sort: true });

  const toggle = (key) => setExpanded((prev) => ({ ...prev, [key]: !prev[key] }));

  const handleChange = (key, value) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className={`${isMobile ? '' : 'glass-card p-5 sticky top-20'} space-y-5`}>
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <AdjustmentsHorizontalIcon className="w-5 h-5 text-primary-400" />
          <h3 className="font-semibold text-dark-100">Filters</h3>
        </div>
        <button onClick={onReset} className="text-xs text-primary-400 hover:text-primary-300 transition-colors">Reset all</button>
        {isMobile && (
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-dark-800 text-dark-400 ml-2">
            <XMarkIcon className="w-5 h-5" />
          </button>
        )}
      </div>

      {/* Sort */}
      <div>
        <button onClick={() => toggle('sort')} className="w-full flex items-center justify-between mb-3 text-dark-300 text-sm font-medium">
          Sort By <span className="text-dark-600">{expanded.sort ? '▲' : '▼'}</span>
        </button>
        {expanded.sort && (
          <select
            value={`${filters.sortBy || 'created_at'}:${filters.sortOrder || 'DESC'}`}
            onChange={(e) => {
              const [sortBy, sortOrder] = e.target.value.split(':');
              onChange({ ...filters, sortBy, sortOrder });
            }}
            className="input text-sm"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>{opt.label}</option>
            ))}
          </select>
        )}
      </div>

      {/* Category */}
      <div>
        <button onClick={() => toggle('category')} className="w-full flex items-center justify-between mb-3 text-dark-300 text-sm font-medium">
          Category <span className="text-dark-600">{expanded.category ? '▲' : '▼'}</span>
        </button>
        {expanded.category && (
          <div className="space-y-2">
            {Object.entries(CATEGORIES).map(([catKey, cat]) => (
              <div key={catKey}>
                <label className="flex items-center gap-2.5 cursor-pointer group">
                  <input
                    type="radio"
                    name="category"
                    checked={filters.category === catKey}
                    onChange={() => handleChange('category', catKey === filters.category ? '' : catKey)}
                    className="accent-primary-500"
                  />
                  <span className="text-dark-300 text-sm group-hover:text-dark-100 transition-colors">{cat.label}</span>
                </label>

                {filters.category === catKey && (
                  <div className="ml-6 mt-2 space-y-1.5">
                    {cat.subcategories.map((sub) => (
                      <label key={sub.value} className="flex items-center gap-2 cursor-pointer group">
                        <input
                          type="radio"
                          name="subcategory"
                          checked={filters.subcategory === sub.value}
                          onChange={() => handleChange('subcategory', sub.value === filters.subcategory ? '' : sub.value)}
                          className="accent-primary-500"
                        />
                        <span className="text-dark-400 text-xs group-hover:text-dark-200 transition-colors">{sub.label}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Price Range */}
      <div>
        <button onClick={() => toggle('price')} className="w-full flex items-center justify-between mb-3 text-dark-300 text-sm font-medium">
          Monthly Rent <span className="text-dark-600">{expanded.price ? '▲' : '▼'}</span>
        </button>
        {expanded.price && (
          <div className="space-y-3">
            <div>
              <label className="label text-xs">Min (₹)</label>
              <input
                type="number"
                value={filters.minRent || ''}
                onChange={(e) => handleChange('minRent', e.target.value)}
                placeholder="0"
                className="input text-sm"
                min="0"
              />
            </div>
            <div>
              <label className="label text-xs">Max (₹)</label>
              <input
                type="number"
                value={filters.maxRent || ''}
                onChange={(e) => handleChange('maxRent', e.target.value)}
                placeholder="Any"
                className="input text-sm"
                min="0"
              />
            </div>
          </div>
        )}
      </div>

      {/* Availability */}
      <div>
        <label className="flex items-center gap-2.5 cursor-pointer group">
          <input
            type="checkbox"
            checked={filters.available === 'true'}
            onChange={(e) => handleChange('available', e.target.checked ? 'true' : '')}
            className="accent-primary-500 w-4 h-4"
          />
          <span className="text-dark-300 text-sm group-hover:text-dark-100 transition-colors">Available only</span>
        </label>
      </div>
    </div>
  );
}
