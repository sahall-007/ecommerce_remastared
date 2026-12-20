import { useDispatch } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { removeWishlistItem, moveToCartThunk } from '../../store/slices/wishlistSlice';
import { fetchCart } from '../../store/slices/cartSlice';
import { formatPrice } from '../../utils/formatPrice';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';
import toast from 'react-hot-toast';

export default function WishlistItem({ item }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const product = item.product;
  const rawImage =
    product?.images?.[0] ||
    product?.variants?.[0]?.images?.[0];
  const imageUrl = getImageUrl(rawImage);

  const handleRemove = async () => {
    try {
      await dispatch(removeWishlistItem(product._id)).unwrap();
      toast.success('Removed from wishlist');
    } catch (err) {
      toast.error(err || 'Failed to remove');
    }
  };

  const handleMoveToCart = async () => {
    try {
      await dispatch(moveToCartThunk(product._id)).unwrap();
      await dispatch(fetchCart());
      toast.success('Moved to cart!');
      navigate('/cart');
    } catch (err) {
      toast.error(err || 'Failed to move to cart');
    }
  };

  if (!product) return null;

  return (
    <div className="card overflow-hidden group">
      <div
        onClick={() => navigate(`/products/${product._id}`)}
        className="cursor-pointer"
      >
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-40 object-contain p-2 bg-gray-950 border-b border-gray-800 group-hover:scale-105 transition-transform duration-300"
          onError={handleImageError}
        />
      </div>
      <div className="p-4">
        <p className="text-xs text-blue-400 font-medium">{product.brand}</p>
        <h3
          onClick={() => navigate(`/products/${product._id}`)}
          className="text-sm font-semibold text-white mt-1 line-clamp-2 cursor-pointer hover:text-blue-400 transition-colors"
        >
          {product.name}
        </h3>
        <p className="text-base font-bold text-white mt-2">{formatPrice(product.basePrice)}</p>
        <div className="flex space-x-2 mt-3">
          <button
            onClick={handleMoveToCart}
            className="flex-1 btn-primary text-xs py-1.5"
          >
            Move to Cart
          </button>
          <button
            onClick={handleRemove}
            className="p-1.5 text-red-400 hover:bg-red-950/40 rounded-lg transition-colors border border-transparent hover:border-red-800/50"
            title="Remove"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
            </svg>
          </button>
        </div>
      </div>
    </div>
  );
}
