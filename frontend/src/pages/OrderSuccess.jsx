import { useParams, useNavigate } from 'react-router-dom';

export default function OrderSuccess() {
  const { orderId } = useParams();
  const navigate = useNavigate();

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <div className="card p-8 sm:p-12 max-w-md w-full text-center">
        {/* Success checkmark */}
        <div className="w-20 h-20 bg-emerald-950/80 text-emerald-400 border border-emerald-800/60 rounded-full flex items-center justify-center mx-auto mb-6 ring-8 ring-emerald-950/40 animate-bounce">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
          </svg>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-white mb-2">
          Order Placed Successfully!
        </h1>
        <p className="text-gray-400 text-sm mb-6">
          Thank you for your purchase. We are getting your order ready to be shipped.
        </p>

        {orderId && (
          <div className="bg-gray-900 border border-gray-800 rounded-xl p-3 mb-8">
            <span className="text-xs text-gray-400 block uppercase tracking-wider">Order ID</span>
            <span className="text-sm font-semibold text-gray-200 break-all">{orderId}</span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-3">
          <button
            onClick={() => navigate('/products')}
            className="btn-secondary flex-1 py-2.5 text-sm font-medium"
          >
            Shop More
          </button>
          <button
            onClick={() => navigate(orderId ? `/orders/${orderId}` : '/orders')}
            className="btn-primary flex-1 py-2.5 text-sm font-medium"
          >
            View Order
          </button>
        </div>
      </div>
    </div>
  );
}
