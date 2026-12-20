import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { formatPrice } from '../../utils/formatPrice';
import { getImageUrl, handleImageError } from '../../utils/imageHelper';
import { selectIsInWishlist } from '../../store/slices/wishlistSlice';
import { toggleWishlistItem, fetchWishlist } from '../../store/slices/wishlistSlice';
import { addItem, fetchCart } from '../../store/slices/cartSlice';
import useAuth from '../../hooks/useAuth';

export default function ProductCard({ product }) {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { isAuthenticated, isGuest } = useAuth();
  const inWishlist = useSelector(selectIsInWishlist(product._id));
  const [heartAnimating, setHeartAnimating] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);

  const rawImage =
    product.images?.[0] ||
    product.variants?.[0]?.images?.[0] ||
    product.variants?.find((v) => v.images && v.images.length > 0)?.images?.[0];
  const imageUrl = getImageUrl(rawImage);

  const handleWishlist = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || isGuest) {
      toast.error('Please login to access this feature');
      return;
    }
    setHeartAnimating(true);
    setTimeout(() => setHeartAnimating(false), 300);
    try {
      await dispatch(toggleWishlistItem(product._id)).unwrap();
      if (!inWishlist) {
        toast.custom((t) => (
          <div
            onClick={() => { navigate('/wishlist'); toast.dismiss(t.id); }}
            className={`${t.visible ? 'animate-enter' : 'animate-leave'} max-w-xs w-full bg-[#111827] shadow-2xl rounded-xl pointer-events-auto flex items-center p-3 border border-gray-800 cursor-pointer text-gray-100`}
          >
            <img
              src={imageUrl}
              alt={product.name}
              className="w-10 h-10 rounded-lg object-cover flex-shrink-0 bg-gray-950"
            />
            <div className="ml-3 flex-1 min-w-0">
              <p className="text-sm font-medium text-white truncate">{product.name}</p>
              <p className="text-xs text-pink-400">Added to Wishlist ♥</p>
            </div>
          </div>
        ), { duration: 3000, position: 'top-right' });
      }
    } catch (err) {
      toast.error(err || 'Failed to update wishlist');
    }
  };

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isAuthenticated || isGuest) {
      toast.error('Please login to access this feature');
      return;
    }
    setCartLoading(true);
    try {
      const variant = product.variants?.[0];
      if (!variant) { toast.error('No variant available'); return; }
      await dispatch(addItem({
        productId: product._id,
        variantName: variant.name,
        variantPrice: variant.price,
        quantity: 1,
      })).unwrap();
      toast.success('Added to cart!');
      navigate('/cart');
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    } finally {
      setCartLoading(false);
    }
  };

  return (
    <div
      onClick={() => navigate(`/products/${product._id}`)}
      className="card overflow-hidden cursor-pointer group hover:shadow-md transition-all duration-200"
    >
      {/* Image */}
      <div className="relative overflow-hidden">
        <img
          src={imageUrl}
          alt={product.name}
          className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
          onError={handleImageError}
        />
        {/* Wishlist heart */}
        <button
          onClick={handleWishlist}
          className={`absolute top-2 right-2 p-1.5 bg-gray-900/80 backdrop-blur-xs border border-gray-700/80 rounded-full shadow-sm hover:scale-110 transition-all duration-200 ${heartAnimating ? 'scale-125' : ''}`}
        >
          <svg
            className={`w-5 h-5 transition-colors duration-200 ${inWishlist ? 'fill-red-500 text-red-500' : 'fill-none text-gray-400'}`}
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </button>
      </div>

      {/* Info */}
      <div className="p-4">
        <p className="text-xs text-blue-400 font-medium uppercase tracking-wide">{product.brand}</p>
        <h3 className="text-sm font-semibold text-white mt-1 line-clamp-2">{product.name}</h3>
        <div className="flex items-center justify-between mt-3">
          <span className="text-lg font-bold text-white">{formatPrice(product.basePrice)}</span>
          <button
            onClick={handleAddToCart}
            disabled={cartLoading}
            className="p-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors disabled:opacity-50 shadow-sm"
            title="Add to Cart"
          >
            {cartLoading ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
            ) : (
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}
