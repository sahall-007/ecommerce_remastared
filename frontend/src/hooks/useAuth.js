import { useSelector } from 'react-redux';
import { selectCurrentUser, selectIsAuthenticated, selectIsGuest } from '../store/slices/authSlice';

function useAuth() {
  const user = useSelector(selectCurrentUser);
  const isAuthenticated = useSelector(selectIsAuthenticated);
  const isGuest = useSelector(selectIsGuest);

  return { user, isAuthenticated, isGuest };
}

export default useAuth;
