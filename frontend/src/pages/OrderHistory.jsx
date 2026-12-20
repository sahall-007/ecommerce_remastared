import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getOrders } from '../api/orders';
import OrderCard from '../components/order/OrderCard';
import { PageLoader } from '../components/common/Loader';

export default function OrderHistory() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    setLoading(true);
    getOrders()
      .then((res) => {
        const data = res.data?.data;
        const list = data?.orders || (Array.isArray(data) ? data : []);
        // sort newest first
        const sorted = [...list].sort(
          (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0)
        );
        setOrders(sorted);
      })
      .catch((err) => setError(err.response?.data?.message || 'Failed to fetch orders'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <PageLoader />;

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-white">Your Orders</h1>
          <p className="text-sm text-gray-400 mt-0.5">Track and manage past purchases</p>
        </div>
      </div>

      {error ? (
        <div className="text-center py-12 text-red-400">{error}</div>
      ) : orders.length === 0 ? (
        <div className="card p-12 text-center">
          <div className="w-16 h-16 bg-gray-800 border border-gray-700 text-gray-400 rounded-full flex items-center justify-center mx-auto mb-4">
            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
            </svg>
          </div>
          <h2 className="text-lg font-semibold text-white mb-1">No Orders Yet</h2>
          <p className="text-sm text-gray-400 mb-6">You haven't placed any orders with us yet.</p>
          <Link to="/products" className="btn-primary inline-block text-sm">
            Start Shopping
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard key={order._id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}
