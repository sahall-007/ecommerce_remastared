import { formatPrice } from '../../utils/formatPrice';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';

export default function OrderItem({ item }) {
  return (
    <div className="flex items-center space-x-4 py-3 border-b border-gray-800 last:border-0">
      <img
        src={getImageUrl(item.image)}
        alt={item.productName}
        className="w-16 h-16 object-contain p-1 bg-gray-950 border border-gray-800 rounded-lg flex-shrink-0"
        onError={handleImageError}
      />
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{item.productName}</p>
        <p className="text-xs text-gray-400">Variant: {item.variantName}</p>
        <p className="text-xs text-gray-400">Qty: {item.quantity}</p>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="text-sm font-semibold text-white">{formatPrice(item.price * item.quantity)}</p>
        <p className="text-xs text-gray-400">{formatPrice(item.price)} each</p>
      </div>
    </div>
  );
}
