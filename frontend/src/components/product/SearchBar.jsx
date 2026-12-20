import { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import useDebounce from '../../hooks/useDebounce';
import { searchProducts } from '../../api/products';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';

export default function SearchBar() {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const debouncedQuery = useDebounce(query, 300);
  const navigate = useNavigate();
  const containerRef = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  useEffect(() => {
    if (!debouncedQuery.trim()) {
      setResults([]);
      setOpen(false);
      return;
    }
    setLoading(true);
    searchProducts(debouncedQuery)
      .then((res) => {
        const data = res.data?.data?.products || res.data?.data || [];
        setResults(Array.isArray(data) ? data.slice(0, 6) : []);
        setOpen(true);
      })
      .catch(() => setResults([]))
      .finally(() => setLoading(false));
  }, [debouncedQuery]);

  const handleSelect = (product) => {
    setOpen(false);
    setQuery('');
    navigate(`/products/${product._id}`);
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') setOpen(false);
  };

  return (
    <div ref={containerRef} className="relative w-full max-w-xl text-left">
      <div className="relative">
        <svg
          className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 pointer-events-none"
          fill="none"
          stroke="currentColor"
          viewBox="0 0 24 24"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
          />
        </svg>
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onKeyDown={handleKeyDown}
          onFocus={() => results.length > 0 && setOpen(true)}
          placeholder="Search for mobiles, laptops..."
          className="w-full pl-11 pr-10 py-3 border border-gray-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 focus:border-transparent bg-gray-900 text-gray-100 placeholder-gray-500 font-medium text-sm shadow-md transition-all"
        />
        {loading && (
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin" />
        )}
      </div>

      {/* Search Results Dropdown */}
      {open && results.length > 0 && (
        <div className="absolute top-full left-0 right-0 mt-2 bg-[#111827] rounded-xl shadow-2xl border border-gray-800 z-50 overflow-hidden divide-y divide-gray-800 animate-in fade-in slide-in-from-top-1 duration-150">
          {results.map((product) => (
            <div
              key={product._id}
              onClick={() => handleSelect(product)}
              className="flex items-center space-x-3.5 px-4 py-3 hover:bg-gray-800/80 cursor-pointer transition-colors duration-150 group"
            >
              {/* Product Image on the Left */}
              <div className="w-12 h-12 rounded-lg bg-gray-950 border border-gray-800 p-1 flex items-center justify-center flex-shrink-0 group-hover:border-blue-500/50 transition-colors">
                <img
                  src={getImageUrl(product.images?.[0] || product.image)}
                  alt={product.name}
                  className="w-full h-full object-contain"
                  onError={handleImageError}
                />
              </div>

              {/* Product Name on the Right (No Price) */}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-100 group-hover:text-blue-400 truncate transition-colors">
                  {product.name}
                </p>
                {product.brand && (
                  <p className="text-xs text-gray-400 capitalize mt-0.5">
                    {product.brand} {product.category ? `• ${product.category}` : ''}
                  </p>
                )}
              </div>

              {/* Arrow Indicator */}
              <svg
                className="w-4 h-4 text-gray-500 group-hover:text-blue-400 group-hover:translate-x-0.5 transition-all flex-shrink-0"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
              </svg>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
