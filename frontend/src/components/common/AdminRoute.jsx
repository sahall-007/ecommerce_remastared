import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { selectCurrentUser, selectIsAuthenticated } from '../../store/slices/authSlice';

export default function AdminRoute({ children }) {
  const token = localStorage.getItem('token');
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!isAuthenticated || user?.role !== 'admin') {
    toast.error('Access denied: Admins only', { id: 'admin-denied' });
    return <Navigate to="/" replace />;
  }

  return children;
}
