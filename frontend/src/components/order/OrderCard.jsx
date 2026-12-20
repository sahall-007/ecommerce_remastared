import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../utils/formatDate';
import { formatPrice } from '../../utils/formatPrice';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';

const STATUS_COLORS = {
  placed: 'bg-blue-950/70 text-blue-300 border border-blue-800/60',
  processing: 'bg-yellow-950/70 text-yellow-300 border border-yellow-800/60',
  shipped: 'bg-purple-950/70 text-purple-300 border border-purple-800/60',
  delivered: 'bg-emerald-950/70 text-emerald-300 border border-emerald-800/60',
  cancelled: 'bg-red-950/70 text-red-300 border border-red-800/60',
  return_requested: 'bg-orange-950/70 text-orange-300 border border-orange-800/60',
  return_approved: 'bg-teal-950/70 text-teal-300 border border-teal-800/60',
  return_rejected: 'bg-rose-950/70 text-rose-300 border border-rose-800/60',
};

export default function OrderCard({ order }) {
  const navigate = useNavigate();
  const images = order.items?.slice(0, 3).map((i) => i.image).filter(Boolean) || [];
  const extra = order.items?.length > 3 ? order.items.length - 3 : 0;

  return (
    <div
      onClick={() => navigate(`/orders/${order._id}`)}
      className="card p-5 cursor-pointer hover:border-gray-700 transition-all duration-200"
    >
      <div className="flex items-center space-x-4">
        {/* Product images */}
        <div className="flex -space-x-2 flex-shrink-0">
          {images.map((img, idx) => (
            <img
              key={idx}
              src={getImageUrl(img)}
              alt=""
              className="w-12 h-12 rounded-lg object-contain p-0.5 bg-gray-950 border-2 border-gray-800 shadow-xs"
              onError={handleImageError}
            />
          ))}
          {extra > 0 && (
            <div className="w-12 h-12 rounded-lg bg-gray-800 border-2 border-gray-700 flex items-center justify-center">
              <span className="text-xs font-medium text-gray-300">+{extra}</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-white">#{order.orderNumber}</p>
            <span className={`badge ${STATUS_COLORS[order.orderStatus] || 'bg-gray-800 text-gray-300 border border-gray-700'} capitalize`}>
              {order.orderStatus?.replace('_', ' ')}
            </span>
          </div>
          <p className="text-xs text-gray-400 mt-1">{formatDate(order.createdAt)}</p>
          <p className="text-sm font-bold text-blue-400 mt-1">{formatPrice(order.grandTotal)}</p>
        </div>
      </div>
    </div>
  );
}
