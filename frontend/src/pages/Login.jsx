import { useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import LoginForm from '../components/auth/LoginForm';
import { setGuest } from '../store/slices/authSlice';
import useAuth from '../hooks/useAuth';

export default function Login() {
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [searchParams, setSearchParams] = useSearchParams();

  useEffect(() => {
    const errCode = searchParams.get('error');
    if (errCode) {
      if (errCode === 'account_blocked') {
        toast.error('Your account has been blocked by administrator', { id: 'gh-err' });
      } else if (errCode === 'github_not_configured') {
        toast.error('GitHub authentication is not configured on the server', { id: 'gh-err' });
      } else {
        toast.error('GitHub authentication failed. Please try again.', { id: 'gh-err' });
      }
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  useEffect(() => {
    if (isAuthenticated) {
      if (user?.role === 'admin') {
        navigate('/admin/dashboard', { replace: true });
      } else {
        navigate('/', { replace: true });
      }
    }
  }, [isAuthenticated, user, navigate]);

  const handleGuestLogin = () => {
    dispatch(setGuest());
    toast.success('Browsing as Guest');
    navigate('/');
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="card p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-white">Welcome Back</h1>
          <p className="text-sm text-gray-400 mt-1">Sign in to your ShopNow account</p>
        </div>
        <LoginForm onGuestLogin={handleGuestLogin} />
      </div>
    </div>
  );
}
