import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getProducts } from '../api/products';
import SearchBar from '../components/product/SearchBar';
import ProductGrid from '../components/product/ProductGrid';
import { SkeletonCard } from '../components/common/Loader';

export default function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    getProducts({ limit: 8 })
      .then((res) => {
        const data = res.data?.data;
        setProducts(data?.products || data || []);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to load products'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 text-white py-16 px-4 border-b border-gray-800">
        <div className="max-w-5xl mx-auto text-center">
          <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight mb-4 text-white">
            Next-Gen Mobiles & Laptops
          </h1>
          <p className="text-lg sm:text-xl text-blue-200/90 mb-8 max-w-2xl mx-auto">
            Discover flagship smartphones and high-performance laptops at unbeatable prices with fast delivery.
          </p>
          <div className="flex justify-center mb-6">
            <SearchBar />
          </div>
          <div className="flex justify-center gap-4">
            <Link
              to="/products?category=Mobile"
              className="bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-sm text-white font-medium px-5 py-2.5 rounded-xl transition-colors"
            >
              Shop Mobiles
            </Link>
            <Link
              to="/products?category=Laptop"
              className="bg-white/10 hover:bg-white/20 border border-white/10 backdrop-blur-sm text-white font-medium px-5 py-2.5 rounded-xl transition-colors"
            >
              Shop Laptops
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-white">Featured Products</h2>
            <p className="text-sm text-gray-400 mt-1">Handpicked tech for you</p>
          </div>
          <Link to="/products" className="text-blue-400 hover:text-blue-300 font-medium text-sm transition-colors">
            View All →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red-400">{error}</div>
        ) : (
          <ProductGrid products={products} />
        )}
      </section>
    </div>
  );
}
