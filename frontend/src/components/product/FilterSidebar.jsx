import { useState, useEffect } from 'react';

const SORT_OPTIONS = [
  { label: 'Price: Low to High', value: 'price_asc' },
  { label: 'Price: High to Low', value: 'price_desc' },
  { label: 'Newest First', value: 'newest' },
];

export default function FilterSidebar({ filters, brands = [], categories = [], onChange, onClear }) {
  const [localMin, setLocalMin] = useState(filters.minPrice || '');
  const [localMax, setLocalMax] = useState(filters.maxPrice || '');

  useEffect(() => {
    setLocalMin(filters.minPrice || '');
    setLocalMax(filters.maxPrice || '');
  }, [filters.minPrice, filters.maxPrice]);

  const handleCategory = (cat) => {
    const current = filters.categories || [];
    const updated = current.includes(cat)
      ? current.filter((c) => c !== cat)
      : [...current, cat];
    onChange({ categories: updated });
  };

  const handleBrand = (brand) => {
    const current = filters.brands || [];
    const updated = current.includes(brand)
      ? current.filter((b) => b !== brand)
      : [...current, brand];
    onChange({ brands: updated });
  };

  const handleSort = (val) => {
    onChange({ sort: val });
  };

  const applyPrice = () => {
    onChange({ minPrice: localMin, maxPrice: localMax });
  };

  return (
    <aside className="w-64 flex-shrink-0">
      <div className="card p-5 sticky top-24">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-semibold text-white">Filters</h2>
          <button onClick={onClear} className="text-xs text-blue-400 hover:underline">Clear All</button>
        </div>

        {/* Category */}
        {categories.length > 0 && (
          <div className="mb-5">
            <h3 className="text-sm font-medium text-gray-300 mb-2">Category</h3>
            {categories.map((c) => {
              const cat = typeof c === 'object' ? c.name : c;
              return (
                <label key={cat} className="flex items-center space-x-2 py-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(filters.categories || []).includes(cat)}
                    onChange={() => handleCategory(cat)}
                    className="w-4 h-4 text-blue-600 rounded bg-gray-800 border-gray-700"
                  />
                  <span className="text-sm capitalize text-gray-300">{cat}</span>
                </label>
              );
            })}
          </div>
        )}

        {/* Brand */}
        {brands.length > 0 && (
          <div className="mb-5">
            <h3 className="text-sm font-medium text-gray-300 mb-2">Brand</h3>
            {brands.map((b, idx) => {
              const brand = typeof b === 'object' && b ? b.name : b;
              if (!brand) return null;
              return (
                <label key={brand || idx} className="flex items-center space-x-2 py-1 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={(filters.brands || []).includes(brand)}
                    onChange={() => handleBrand(brand)}
                    className="w-4 h-4 text-blue-600 rounded bg-gray-800 border-gray-700"
                  />
                  <span className="text-sm text-gray-300">{brand}</span>
                </label>
              );
            })}
          </div>
        )}

        {/* Sort */}
        <div className="mb-5">
          <h3 className="text-sm font-medium text-gray-300 mb-2">Sort By</h3>
          {SORT_OPTIONS.map((opt) => (
            <label key={opt.value} className="flex items-center space-x-2 py-1 cursor-pointer">
              <input
                type="radio"
                name="sort"
                value={opt.value}
                checked={filters.sort === opt.value}
                onChange={() => handleSort(opt.value)}
                className="w-4 h-4 text-blue-600 bg-gray-800 border-gray-700"
              />
              <span className="text-sm text-gray-300">{opt.label}</span>
            </label>
          ))}
        </div>

        {/* Price range */}
        <div className="mb-5">
          <h3 className="text-sm font-medium text-gray-300 mb-2">Price Range (₹)</h3>
          <div className="flex space-x-2">
            <input
              type="number"
              placeholder="Min"
              value={localMin}
              onChange={(e) => setLocalMin(e.target.value)}
              className="input-field text-sm"
            />
            <input
              type="number"
              placeholder="Max"
              value={localMax}
              onChange={(e) => setLocalMax(e.target.value)}
              className="input-field text-sm"
            />
          </div>
          <button
            onClick={applyPrice}
            className="mt-2 w-full btn-primary text-sm py-1.5"
          >
            Apply
          </button>
        </div>
      </div>
    </aside>
  );
}
