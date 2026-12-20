import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import {
  fetchWishlist,
  clearWishlistThunk,
  moveAllToCartThunk,
  selectWishlistItems,
  selectWishlistLoading,
} from '../store/slices/wishlistSlice';
import { fetchCart } from '../store/slices/cartSlice';
import WishlistItem from '../components/wishlist/WishlistItem';
import { PageLoader } from '../components/common/Loader';

export default function Wishlist() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectWishlistItems);
  const loading = useSelector(selectWishlistLoading);

  useEffect(() => {
    dispatch(fetchWishlist());
  }, [dispatch]);

  const handleClearAll = async () => {
    try {
      await dispatch(clearWishlistThunk()).unwrap();
      toast.success('Wishlist cleared');
    } catch (err) {
      toast.error(err || 'Failed to clear wishlist');
    }
  };

  const handleMoveAllToCart = async () => {
    try {
      await dispatch(moveAllToCartThunk()).unwrap();
      await dispatch(fetchCart());
      toast.success('All items moved to cart!');
      navigate('/cart');
    } catch (err) {
      toast.error(err || 'Failed to move items');
    }
  };

  if (loading && items.length === 0) return <PageLoader />;

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center">
        <div className="w-20 h-20 bg-pink-950/70 text-pink-400 border border-pink-800/60 rounded-full flex items-center justify-center mx-auto mb-4">
          <svg className="w-10 h-10" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
          </svg>
        </div>
        <h2 className="text-2xl font-bold text-white mb-2">Your Wishlist is Empty</h2>
        <p className="text-gray-400 mb-6">Explore products and tap the heart icon to save your favorites.</p>
        <Link to="/products" className="btn-primary inline-block">
          Discover Products
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
        <h1 className="text-2xl font-bold text-white">My Wishlist ({items.length})</h1>
        <div className="flex items-center space-x-3">
          <button
            onClick={handleMoveAllToCart}
            className="btn-primary text-sm py-2 px-4"
          >
            Move All to Cart
          </button>
          <button
            onClick={handleClearAll}
            className="text-sm text-red-400 hover:text-red-300 font-medium px-3 py-2 transition-colors"
          >
            Delete All
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
        {items.map((item, idx) => (
          <WishlistItem key={item._id || item.product?._id || idx} item={item} />
        ))}
      </div>
    </div>
  );
}
