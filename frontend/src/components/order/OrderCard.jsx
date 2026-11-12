import { useNavigate } from 'react-router-dom';
import { formatDate } from '../../utils/formatDate';
import { formatPrice } from '../../utils/formatPrice';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';

const STATUS_COLORS = {
  placed: 'bg-blue-100 text-blue-800',
  processing: 'bg-yellow-100 text-yellow-800',
  shipped: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
  return_requested: 'bg-orange-100 text-orange-800',
  return_approved: 'bg-teal-100 text-teal-800',
  return_rejected: 'bg-gray-100 text-gray-800',
};

export default function OrderCard({ order }) {
  const navigate = useNavigate();
  const images = order.items?.slice(0, 3).map((i) => i.image).filter(Boolean) || [];
  const extra = order.items?.length > 3 ? order.items.length - 3 : 0;

  return (
    <div
      onClick={() => navigate(`/orders/${order._id}`)}
      className="card p-5 cursor-pointer hover:shadow-md transition-shadow duration-200"
    >
      <div className="flex items-center space-x-4">
        {/* Product images */}
        <div className="flex -space-x-2 flex-shrink-0">
          {images.map((img, idx) => (
            <img
              key={idx}
              src={getImageUrl(img)}
              alt=""
              className="w-12 h-12 rounded-lg object-contain p-0.5 bg-white border-2 border-white shadow-xs"
              onError={handleImageError}
            />
          ))}
          {extra > 0 && (
            <div className="w-12 h-12 rounded-lg bg-gray-100 border-2 border-white flex items-center justify-center">
              <span className="text-xs font-medium text-gray-600">+{extra}</span>
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between">
            <p className="text-sm font-semibold text-gray-900">#{order.orderNumber}</p>
            <span className={`badge ${STATUS_COLORS[order.orderStatus] || 'bg-gray-100 text-gray-700'} capitalize`}>
              {order.orderStatus?.replace('_', ' ')}
            </span>
          </div>
          <p className="text-xs text-gray-500 mt-1">{formatDate(order.createdAt)}</p>
          <p className="text-sm font-bold text-blue-600 mt-1">{formatPrice(order.grandTotal)}</p>
        </div>
      </div>
    </div>
  );
}
