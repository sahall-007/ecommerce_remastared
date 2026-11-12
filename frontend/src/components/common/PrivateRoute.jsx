import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import toast from 'react-hot-toast';
import { selectCurrentUser, selectIsAuthenticated, selectIsGuest } from '../../store/slices/authSlice';

export default function PrivateRoute({ children }) {
  const token = localStorage.getItem('token');
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isGuest = useSelector(selectIsGuest);

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (isGuest || user?.isGuest) {
    toast.error('Please login to access this feature');
    return <Navigate to="/login" replace />;
  }

  return children;
}
