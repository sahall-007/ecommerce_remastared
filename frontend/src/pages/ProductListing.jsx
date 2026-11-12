import { useEffect, useState, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getProducts } from '../api/products';
import { getCategories } from '../api/categories';
import { getBrands } from '../api/brands';
import FilterSidebar from '../components/product/FilterSidebar';
import ProductGrid from '../components/product/ProductGrid';
import Pagination from '../components/common/Pagination';
import { SkeletonCard } from '../components/common/Loader';

export default function ProductListing() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [allBrands, setAllBrands] = useState([]);
  const [allCategories, setAllCategories] = useState([]);

  // Fetch active Categories and Brands from backend
  useEffect(() => {
    getCategories()
      .then((res) => {
        const payload = res?.data?.data || res?.data;
        const list = payload?.categories || (Array.isArray(payload) ? payload : []);
        const names = list.map((c) => (typeof c === 'object' && c ? c.name : c)).filter(Boolean);
        setAllCategories(names);
      })
      .catch(() => {});

    getBrands()
      .then((res) => {
        const payload = res?.data?.data || res?.data;
        const list = payload?.brands || (Array.isArray(payload) ? payload : []);
        const names = list.map((b) => (typeof b === 'object' && b ? b.name : b)).filter(Boolean);
        setAllBrands(names);
      })
      .catch(() => {});
  }, []);

  const filters = useMemo(() => ({
    categories: searchParams.get('category') ? searchParams.get('category').split(',') : [],
    brands: searchParams.get('brand') ? searchParams.get('brand').split(',') : [],
    sort: searchParams.get('sort') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    page: Number(searchParams.get('page')) || 1,
  }), [searchParams]);

  useEffect(() => {
    setLoading(true);
    setError(null);
    const params = { page: filters.page, limit: 12 };
    if (filters.categories.length) params.category = filters.categories.join(',');
    if (filters.brands.length) params.brand = filters.brands.join(',');
    if (filters.sort) params.sort = filters.sort;
    if (filters.minPrice) params.minPrice = filters.minPrice;
    if (filters.maxPrice) params.maxPrice = filters.maxPrice;

    getProducts(params)
      .then((res) => {
        const data = res.data?.data;
        const list = data?.products || [];
        setProducts(list);
        setTotalPages(data?.pagination?.totalPages || data?.totalPages || 1);
        setTotal(data?.pagination?.total || data?.total || list.length);
        const brandsInResult = list
          .map((p) => (typeof p.brand === 'object' && p.brand ? p.brand.name : p.brand))
          .filter(Boolean);
        setAllBrands((prev) => {
          const prevNames = prev.map((b) => (typeof b === 'object' && b ? b.name : b)).filter(Boolean);
          return [...new Set([...prevNames, ...brandsInResult])].sort();
        });
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load products'))
      .finally(() => setLoading(false));
  }, [filters]);

  const handleFilterChange = (updates) => {
    const next = new URLSearchParams(searchParams);
    if ('categories' in updates) {
      if (updates.categories.length) next.set('category', updates.categories.join(','));
      else next.delete('category');
    }
    if ('brands' in updates) {
      if (updates.brands.length) next.set('brand', updates.brands.join(','));
      else next.delete('brand');
    }
    if ('sort' in updates) {
      if (updates.sort) next.set('sort', updates.sort);
      else next.delete('sort');
    }
    if ('minPrice' in updates) {
      if (updates.minPrice) next.set('minPrice', updates.minPrice);
      else next.delete('minPrice');
    }
    if ('maxPrice' in updates) {
      if (updates.maxPrice) next.set('maxPrice', updates.maxPrice);
      else next.delete('maxPrice');
    }
    next.set('page', '1');
    setSearchParams(next);
  };

  const handleClear = () => {
    setSearchParams({});
  };

  const handlePageChange = (newPage) => {
    const next = new URLSearchParams(searchParams);
    next.set('page', String(newPage));
    setSearchParams(next);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col md:flex-row gap-8">
        <FilterSidebar
          filters={filters}
          brands={allBrands}
          categories={allCategories}
          onChange={handleFilterChange}
          onClear={handleClear}
        />

        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-6">
            <h1 className="text-2xl font-bold text-gray-900">All Products</h1>
            <span className="text-sm text-gray-500">{total} items found</span>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : error ? (
            <div className="text-center py-12 text-red-500">{error}</div>
          ) : (
            <>
              <ProductGrid products={products} />
              <Pagination
                page={filters.page}
                totalPages={totalPages}
                onPageChange={handlePageChange}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}
