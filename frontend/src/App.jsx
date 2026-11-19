import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import toast from 'react-hot-toast';

import Navbar from './components/common/Navbar';
import Footer from './components/common/Footer';
import PrivateRoute from './components/common/PrivateRoute';
import AdminRoute from './components/common/AdminRoute';
import AdminLayout from './components/admin/AdminLayout';

import Home from './pages/Home';
import ProductListing from './pages/ProductListing';
import ProductDetail from './pages/ProductDetail';
import Cart from './pages/Cart';
import Wishlist from './pages/Wishlist';
import Checkout from './pages/Checkout';
import OrderSuccess from './pages/OrderSuccess';
import OrderHistory from './pages/OrderHistory';
import OrderDetail from './pages/OrderDetail';
import Wallet from './pages/Wallet';
import Profile from './pages/Profile';
import ChangePassword from './pages/ChangePassword';
import Login from './pages/Login';
import Register from './pages/Register';
import NotFound from './pages/NotFound';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminUsers from './pages/admin/AdminUsers';
import AdminProducts from './pages/admin/AdminProducts';
import ProductForm from './pages/admin/ProductForm';
import AdminCategories from './pages/admin/AdminCategories';
import AdminBrands from './pages/admin/AdminBrands';
import AdminOrders from './pages/admin/AdminOrders';

import { selectIsAuthenticated, logout, updateUser } from './store/slices/authSlice';
import { fetchCart, clearCartLocal } from './store/slices/cartSlice';
import { fetchWishlist, clearWishlistLocal } from './store/slices/wishlistSlice';
import { getProfile } from './api/user';

function StoreLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}

function AppContent() {
  const dispatch = useDispatch();
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const location = useLocation();

  // Initial Auth & Blocked Check on App mount / route change
  useEffect(() => {
    const token = localStorage.getItem('token');
    if (token && isAuthenticated) {
      getProfile()
        .then((res) => {
          const u = res.data?.data?.user;
          if (u?.isBlocked) {
            dispatch(logout());
            dispatch(clearCartLocal());
            dispatch(clearWishlistLocal());
            toast.error('Your account has been blocked by administrator');
            window.location.href = '/login';
            return;
          }
          if (u) {
            dispatch(updateUser(u));
          }
        })
        .catch((err) => {
          const status = err.response?.status;
          const msg = err.response?.data?.message?.toLowerCase() || '';
          if (status === 403 || msg.includes('blocked')) {
            dispatch(logout());
            dispatch(clearCartLocal());
            dispatch(clearWishlistLocal());
            toast.error('Your account has been blocked by administrator');
            window.location.href = '/login';
          }
        });

      dispatch(fetchCart());
      dispatch(fetchWishlist());
    }
  }, [isAuthenticated, dispatch]);

  return (
    <>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Routes>
        {/* Admin Section (Standalone Sidebar Layout) */}
        <Route
          path="/admin"
          element={
            <AdminRoute>
              <AdminLayout />
            </AdminRoute>
          }
        >
          <Route index element={<Navigate to="/admin/dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="users" element={<AdminUsers />} />
          <Route path="products" element={<AdminProducts />} />
          <Route path="products/add" element={<ProductForm />} />
          <Route path="products/edit/:id" element={<ProductForm />} />
          <Route path="categories" element={<AdminCategories />} />
          <Route path="brands" element={<AdminBrands />} />
          <Route path="orders" element={<AdminOrders />} />
        </Route>

        {/* Public & Customer Storefront Routes */}
        <Route
          path="/"
          element={
            <StoreLayout>
              <Home />
            </StoreLayout>
          }
        />
        <Route
          path="/products"
          element={
            <StoreLayout>
              <ProductListing />
            </StoreLayout>
          }
        />
        <Route
          path="/products/:id"
          element={
            <StoreLayout>
              <ProductDetail />
            </StoreLayout>
          }
        />

        {/* Customer Protected Routes */}
        <Route
          path="/cart"
          element={
            <StoreLayout>
              <PrivateRoute>
                <Cart />
              </PrivateRoute>
            </StoreLayout>
          }
        />
        <Route
          path="/wishlist"
          element={
            <StoreLayout>
              <PrivateRoute>
                <Wishlist />
              </PrivateRoute>
            </StoreLayout>
          }
        />
        <Route
          path="/checkout"
          element={
            <StoreLayout>
              <PrivateRoute>
                <Checkout />
              </PrivateRoute>
            </StoreLayout>
          }
        />
        <Route
          path="/order-success/:orderId"
          element={
            <StoreLayout>
              <PrivateRoute>
                <OrderSuccess />
              </PrivateRoute>
            </StoreLayout>
          }
        />
        <Route
          path="/orders"
          element={
            <StoreLayout>
              <PrivateRoute>
                <OrderHistory />
              </PrivateRoute>
            </StoreLayout>
          }
        />
        <Route
          path="/orders/:id"
          element={
            <StoreLayout>
              <PrivateRoute>
                <OrderDetail />
              </PrivateRoute>
            </StoreLayout>
          }
        />
        <Route
          path="/wallet"
          element={
            <StoreLayout>
              <PrivateRoute>
                <Wallet />
              </PrivateRoute>
            </StoreLayout>
          }
        />
        <Route
          path="/profile"
          element={
            <StoreLayout>
              <PrivateRoute>
                <Profile />
              </PrivateRoute>
            </StoreLayout>
          }
        />
        <Route
          path="/change-password"
          element={
            <StoreLayout>
              <PrivateRoute>
                <ChangePassword />
              </PrivateRoute>
            </StoreLayout>
          }
        />

        {/* Auth Routes */}
        <Route
          path="/login"
          element={
            <StoreLayout>
              <Login />
            </StoreLayout>
          }
        />
        <Route
          path="/register"
          element={
            <StoreLayout>
              <Register />
            </StoreLayout>
          }
        />

        {/* 404 */}
        <Route
          path="*"
          element={
            <StoreLayout>
              <NotFound />
            </StoreLayout>
          }
        />
      </Routes>
    </>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
