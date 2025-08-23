import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../store/AuthProvider';
import Loader from '../components/Loader';

export default function ProtectedRoute({ children }: { children: React.ReactElement }) {
  const { accessToken, ready } = useAuth();
  const location = useLocation();

  if (!ready) return <Loader label="Loading session..." />;
  if (!accessToken) return <Navigate to="/login" replace state={{ from: location }} />;

  return children;
}
