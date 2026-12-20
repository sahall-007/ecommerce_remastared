import { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import toast from 'react-hot-toast';
import { refresh } from '../api/auth';
import { getProfile } from '../api/user';
import { setCredentials } from '../store/slices/authSlice';
import { fetchCart } from '../store/slices/cartSlice';
import { fetchWishlist } from '../store/slices/wishlistSlice';

export default function GithubCallback() {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const handled = useRef(false);

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;

    const completeGithubLogin = async () => {
      try {
        const refreshRes = await refresh();
        const accessToken =
          refreshRes.data?.data?.accessToken || refreshRes.data?.accessToken;

        if (!accessToken) {
          throw new Error('Missing access token');
        }

        localStorage.setItem('token', accessToken);
        const profileRes = await getProfile();
        const user = profileRes.data?.data?.user || profileRes.data?.user;

        if (!user) {
          throw new Error('Failed to load user profile');
        }

        dispatch(setCredentials({ token: accessToken, user }));
        await Promise.all([dispatch(fetchCart()), dispatch(fetchWishlist())]);
        toast.success(`Welcome, ${user.name}!`);

        if (user.role === 'admin') {
          navigate('/admin/dashboard', { replace: true });
        } else {
          navigate('/', { replace: true });
        }
      } catch (err) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        toast.error(err.response?.data?.message || 'GitHub login failed. Please try again.');
        navigate('/login', { replace: true });
      }
    };

    completeGithubLogin();
  }, [dispatch, navigate]);

  return (
    <div className="min-h-[70vh] flex flex-col items-center justify-center px-4">
      <div className="w-10 h-10 border-4 border-gray-700 border-t-blue-500 rounded-full animate-spin mb-4" />
      <p className="text-gray-300 text-sm font-medium">Signing you in with GitHub...</p>
    </div>
  );
}
