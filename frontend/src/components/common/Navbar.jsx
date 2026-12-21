import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../../store/slices/authSlice';
import { clearCartLocal } from '../../store/slices/cartSlice';
import { clearWishlistLocal } from '../../store/slices/wishlistSlice';
import { selectItemCount } from '../../store/slices/cartSlice';
import { selectWishlistCount } from '../../store/slices/wishlistSlice';
import useAuth from '../../hooks/useAuth';
import { useState, useRef, useEffect } from 'react';
import toast from 'react-hot-toast';
import * as authAPI from '../../api/auth';
import { getImageUrl } from '../../utils/imageHelper';

export default function Navbar() {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, isAuthenticated, isGuest } = useAuth();
  const cartCount = useSelector(selectItemCount);
  const wishlistCount = useSelector(selectWishlistCount);
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const [imgError, setImgError] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    setImgError(false);
  }, [user?.profileImage]);

  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handleLogout = async () => {
    try {
      await authAPI.logout();
    } catch { }
    dispatch(logout());
    dispatch(clearCartLocal());
    dispatch(clearWishlistLocal());
    setDropdownOpen(false);
    navigate('/login');
    toast.success('Logged out successfully');
  };

  return (
    <nav className="bg-[#111827]/95 backdrop-blur-md shadow-md border-b border-gray-800 sticky top-0 z-50 text-gray-100">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center shadow-xs">
              <span className="text-white font-bold text-sm">S</span>
            </div>
            <span className="font-bold text-xl text-white tracking-tight">ShopNow</span>
          </Link>

          {/* Nav links */}
          <div className="hidden md:flex items-center space-x-8">
            <Link to="/" className="text-gray-300 hover:text-blue-400 font-medium transition-colors">Home</Link>
            <Link to="/products" className="text-gray-300 hover:text-blue-400 font-medium transition-colors">Products</Link>
            {user?.role === 'admin' && (
              <Link
                to="/admin/dashboard"
                className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold bg-purple-950/60 text-purple-300 border border-purple-800/60 hover:bg-purple-900/50 transition-colors"
              >
                Admin Panel
              </Link>
            )}
          </div>

          {/* Right side */}
          <div className="flex items-center space-x-4">
            {/* Wishlist */}
            <Link
              to="/wishlist"
              onClick={(e) => {
                if (isGuest || !isAuthenticated) {
                  e.preventDefault();
                  toast.error('Please login to access this feature');
                  navigate('/login');
                }
              }}
              className="relative p-2 text-gray-300 hover:text-blue-400 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
              </svg>
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart */}
            <Link
              to="/cart"
              onClick={(e) => {
                if (isGuest || !isAuthenticated) {
                  e.preventDefault();
                  toast.error('Please login to access this feature');
                  navigate('/login');
                }
              }}
              className="relative p-2 text-gray-300 hover:text-blue-400 transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-blue-600 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center font-bold">
                  {cartCount}
                </span>
              )}
            </Link>

            {/* Auth section */}
            {isAuthenticated ? (
              <div className="relative" ref={dropdownRef}>
                <button
                  onClick={() => setDropdownOpen(!dropdownOpen)}
                  className="flex items-center space-x-2 p-2 rounded-lg hover:bg-gray-800 transition-colors"
                >
                  <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center shadow-xs overflow-hidden border border-blue-500/60">
                    {user?.profileImage && !imgError ? (
                      <img
                        src={getImageUrl(user.profileImage)}
                        alt={user?.name || 'User'}
                        onError={() => setImgError(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <span className="text-white text-sm font-medium">
                        {user?.name?.[0]?.toUpperCase() || 'U'}
                      </span>
                    )}
                  </div>
                  <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                  </svg>
                </button>

                {dropdownOpen && (
                  <div className="absolute right-0 mt-2 w-52 bg-[#111827] rounded-xl shadow-2xl border border-gray-800 py-1.5 z-50 animate-in fade-in zoom-in-95 duration-150">
                    <div className="px-4 py-2.5 border-b border-gray-800">
                      <p className="text-sm font-semibold text-white">{user?.name}</p>
                      <p className="text-xs text-gray-400 truncate">{user?.email}</p>
                    </div>
                    <div className="py-1">
                      {user?.role === 'admin' && (
                        <Link
                          to="/admin/dashboard"
                          onClick={() => setDropdownOpen(false)}
                          className="block px-4 py-2 text-sm text-purple-400 font-medium hover:bg-purple-950/40"
                        >
                          ⚙️ Admin Panel
                        </Link>
                      )}
                      <Link to="/profile" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white">Profile</Link>
                      <Link to="/orders" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white">Orders</Link>
                      <Link to="/wallet" onClick={() => setDropdownOpen(false)} className="block px-4 py-2 text-sm text-gray-300 hover:bg-gray-800 hover:text-white">Wallet</Link>
                    </div>
                    <div className="pt-1 border-t border-gray-800">
                      <button onClick={handleLogout} className="w-full text-left px-4 py-2 text-sm text-red-400 hover:bg-red-950/40 transition-colors">Logout</button>
                    </div>
                  </div>
                )}
              </div>
            ) : isGuest ? (
              <div className="flex items-center space-x-2">
                <span className="text-xs bg-yellow-950/60 text-yellow-400 border border-yellow-800/50 px-2 py-1 rounded-full font-medium">Guest</span>
                <Link to="/login" className="btn-primary text-sm py-1.5 px-3">Login</Link>
                <Link to="/register" className="btn-secondary text-sm py-1.5 px-3">Register</Link>
              </div>
            ) : (
              <div className="flex items-center space-x-2">
                <Link to="/login" className="btn-primary text-sm py-1.5 px-3">Login</Link>
                <Link to="/register" className="btn-secondary text-sm py-1.5 px-3">Register</Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
}
