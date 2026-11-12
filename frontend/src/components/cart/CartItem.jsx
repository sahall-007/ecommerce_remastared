import { useDispatch } from 'react-redux';
import { updateItem, removeItem } from '../../store/slices/cartSlice';
import { formatPrice } from '../../utils/formatPrice';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';
import toast from 'react-hot-toast';

export default function CartItem({ item }) {
  const dispatch = useDispatch();
  const rawImage =
    item.image ||
    item.product?.images?.[0] ||
    item.product?.variants?.find((v) => v.name === item.variantName)?.images?.[0] ||
    item.product?.variants?.[0]?.images?.[0];
  const imageUrl = getImageUrl(rawImage);

  const productId = item.product?._id || item.product;

  const handleQtyChange = async (newQty) => {
    if (newQty < 1) return;
    try {
      await dispatch(updateItem({ productId, variantName: item.variantName, quantity: newQty })).unwrap();
    } catch (err) {
      toast.error(err || 'Failed to update quantity');
    }
  };

  const handleRemove = async () => {
    try {
      await dispatch(removeItem({ productId, variantName: item.variantName })).unwrap();
      toast.success('Item removed');
    } catch (err) {
      toast.error(err || 'Failed to remove item');
    }
  };

  return (
    <div className="flex items-center space-x-4 p-4 card mb-3">
      <img
        src={imageUrl}
        alt={item.product?.name}
        className="w-20 h-20 object-contain p-1 bg-gray-50 rounded-lg flex-shrink-0"
        onError={handleImageError}
      />
      <div className="flex-1 min-w-0">
        <h3 className="font-medium text-gray-900 text-sm truncate">{item.product?.name || 'Product'}</h3>
        <p className="text-xs text-gray-500 mt-0.5">Variant: {item.variantName}</p>
        <p className="text-sm font-semibold text-blue-600 mt-1">{formatPrice(item.variantPrice)}</p>
      </div>
      <div className="flex items-center space-x-2">
        <button
          onClick={() => handleQtyChange(item.quantity - 1)}
          className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:bg-gray-100 transition-colors text-gray-700"
        >
          −
        </button>
        <span className="w-8 text-center text-sm font-medium">{item.quantity}</span>
        <button
          onClick={() => handleQtyChange(item.quantity + 1)}
          className="w-8 h-8 flex items-center justify-center rounded-full border border-gray-300 hover:bg-gray-100 transition-colors text-gray-700"
        >
          +
        </button>
      </div>
      <div className="text-right flex-shrink-0">
        <p className="font-semibold text-gray-900">{formatPrice(item.variantPrice * item.quantity)}</p>
        <button
          onClick={handleRemove}
          className="mt-1 text-xs text-red-500 hover:text-red-700 transition-colors"
        >
          Remove
        </button>
      </div>
    </div>
  );
}
