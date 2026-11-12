import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { getProductById, getRecommended } from '../api/products';
import { addItem } from '../store/slices/cartSlice';
import { toggleWishlistItem, selectIsInWishlist } from '../store/slices/wishlistSlice';
import useAuth from '../hooks/useAuth';
import ImageZoom from '../components/product/ImageZoom';
import VariantSelector from '../components/product/VariantSelector';
import ProductCard from '../components/common/ProductCard';
import { PageLoader } from '../components/common/Loader';
import { formatPrice } from '../utils/formatPrice';
import { getImageUrl, handleImageError, DEFAULT_PRODUCT_IMAGE } from '../utils/imageHelper';

export default function ProductDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { isAuthenticated, isGuest } = useAuth();
  const inWishlist = useSelector(selectIsInWishlist(id));

  const [product, setProduct] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [selectedVariant, setSelectedVariant] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [addingToCart, setAddingToCart] = useState(false);

  useEffect(() => {
    setLoading(true);
    setActiveImage(0);
    Promise.all([getProductById(id), getRecommended(id).catch(() => ({ data: { data: { products: [] } } }))])
      .then(([prodRes, recRes]) => {
        const prod = prodRes.data?.data?.product;
        setProduct(prod);
        setSelectedVariant(prod?.variants?.[0] || null);
        setRecommended(recRes.data?.data?.products || []);
      })
      .catch(() => {
        toast.error('Product not found');
        navigate('/products');
      })
      .finally(() => setLoading(false));
  }, [id, navigate]);

  useEffect(() => {
    setActiveImage(0);
  }, [selectedVariant]);

  const handleAddToCart = async () => {
    if (!isAuthenticated || isGuest) {
      toast.error('Please login to access this feature');
      return;
    }
    setAddingToCart(true);
    try {
      const varName =
        selectedVariant?.name ||
        [selectedVariant?.color, selectedVariant?.storage].filter(Boolean).join(' - ') ||
        'Standard';
      await dispatch(
        addItem({
          productId: product._id,
          variantName: varName,
          variantPrice: selectedVariant?.price ?? product.basePrice,
          quantity: 1,
        })
      ).unwrap();
      toast.success('Added to cart!');
      navigate('/cart');
    } catch (err) {
      toast.error(err || 'Failed to add to cart');
    } finally {
      setAddingToCart(false);
    }
  };

  const handleWishlist = async () => {
    if (!isAuthenticated || isGuest) {
      toast.error('Please login to access this feature');
      return;
    }
    try {
      await dispatch(toggleWishlistItem(product._id)).unwrap();
      if (!inWishlist) {
        toast.custom(
          (t) => (
            <div
              onClick={() => {
                navigate('/wishlist');
                toast.dismiss(t.id);
              }}
              className="max-w-xs w-full bg-white shadow-lg rounded-xl pointer-events-auto flex items-center p-3 border border-gray-100 cursor-pointer"
            >
              <img
                src={product.images?.[0] || 'https://via.placeholder.com/40x40'}
                alt={product.name}
                className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
              />
              <div className="ml-3 flex-1 min-w-0">
                <p className="text-sm font-medium text-gray-900 truncate">{product.name}</p>
                <p className="text-xs text-pink-500">Added to Wishlist ♥</p>
              </div>
            </div>
          ),
          { duration: 3000, position: 'top-right' }
        );
      } else {
        toast.success('Removed from wishlist');
      }
    } catch (err) {
      toast.error(err || 'Failed to update wishlist');
    }
  };

  if (loading) return <PageLoader />;
  if (!product) return null;

  const variantImages =
    selectedVariant?.images && selectedVariant.images.length > 0
      ? selectedVariant.images
      : product.images && product.images.length > 0
      ? product.images
      : [];
  const images = variantImages.length > 0 ? variantImages : [DEFAULT_PRODUCT_IMAGE];
  const currentPrice = selectedVariant?.price ?? product.basePrice;
  const currentStock = selectedVariant?.stock ?? 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Main Grid: LEFT = Image Gallery with zoom, RIGHT = Product Info */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 items-start">
        {/* Left: Image Gallery + Zoom */}
        <div className="space-y-4 order-1 lg:order-1">
          <ImageZoom src={images[activeImage]} alt={product.name} />
          {images.length > 1 && (
            <div className="flex space-x-3 overflow-x-auto pb-1 pt-1">
              {images.map((img, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setActiveImage(idx)}
                  className={`w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 transition-all ${
                    activeImage === idx
                      ? 'border-blue-500 shadow-sm ring-2 ring-blue-500/20'
                      : 'border-gray-200 opacity-70 hover:opacity-100 hover:border-gray-300'
                  }`}
                >
                  <img
                    src={getImageUrl(img)}
                    alt={`${product.name} ${idx + 1}`}
                    className="w-full h-full object-contain p-1"
                    onError={handleImageError}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info */}
        <div className="space-y-6 order-2 lg:order-2">
          <div>
            <div className="flex items-center space-x-2 mb-2">
              <span className="badge bg-blue-100 text-blue-800 uppercase font-semibold">
                {product.brand}
              </span>
              <span className="badge bg-gray-100 text-gray-700 capitalize font-medium">
                {product.category}
              </span>
            </div>
            <h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">
              {product.name}
            </h1>
          </div>

          <div className="flex items-baseline space-x-3">
            <span className="text-3xl font-black text-gray-900">
              {formatPrice(currentPrice)}
            </span>
            <span
              className={`badge text-xs font-semibold px-2.5 py-1 ${
                currentStock > 0 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
              }`}
            >
              {currentStock > 0 ? `In Stock (${currentStock} units)` : 'Out of Stock'}
            </span>
          </div>

          <VariantSelector
            variants={product.variants}
            selected={selectedVariant}
            onSelect={setSelectedVariant}
          />

          <div className="flex space-x-3 pt-2">
            <button
              onClick={handleAddToCart}
              disabled={addingToCart || currentStock === 0}
              className="btn-primary flex-1 py-3 text-base font-semibold shadow-sm hover:shadow transition-all disabled:opacity-50"
            >
              {addingToCart ? 'Adding...' : 'Add to Cart'}
            </button>
            <button
              onClick={handleWishlist}
              className={`px-4 py-3 rounded-lg border transition-all flex items-center justify-center ${
                inWishlist
                  ? 'border-red-500 bg-red-50 text-red-500 shadow-xs'
                  : 'border-gray-300 text-gray-600 hover:border-red-400 hover:text-red-500 hover:bg-gray-50'
              }`}
              title={inWishlist ? 'Remove from Wishlist' : 'Add to Wishlist'}
            >
              <svg
                className={`w-6 h-6 ${inWishlist ? 'fill-red-500 text-red-500' : 'fill-none text-gray-600'}`}
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                />
              </svg>
            </button>
          </div>

          <div className="border-t border-gray-200 pt-5">
            <h3 className="text-sm font-semibold text-gray-900 mb-2">Description</h3>
            <p className="text-gray-600 text-sm leading-relaxed whitespace-pre-line">
              {product.description}
            </p>
          </div>
        </div>
      </div>

      {/* Recommended Products */}
      {recommended.length > 0 && (
        <section className="mt-16 border-t border-gray-200 pt-10">
          <h2 className="text-xl font-bold text-gray-900 mb-6">Recommended Products</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            {recommended.slice(0, 6).map((rec) => (
              <ProductCard key={rec._id} product={rec} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
