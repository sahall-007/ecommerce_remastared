import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import LoginForm from '../components/auth/LoginForm';
import { guestLogin } from '../api/auth';
import { setCredentials } from '../store/slices/authSlice';
import useAuth from '../hooks/useAuth';

export default function Login() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleGuestLogin = async () => {
    try {
      const res = await guestLogin();
      const { accessToken, user } = res.data.data;
      dispatch(setCredentials({ token: accessToken, user: { ...user, isGuest: true } }));
      toast.success('Browsing as Guest');
      navigate('/');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Guest login failed');
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="card p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-gray-900">Welcome Back</h1>
          <p className="text-sm text-gray-500 mt-1">Sign in to your ShopNow account</p>
        </div>
        <LoginForm onGuestLogin={handleGuestLogin} />
      </div>
    </div>
  );
}
