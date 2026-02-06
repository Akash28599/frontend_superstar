import { Navigate, Outlet } from 'react-router-dom';
import { useAdminAuthStore } from '../store/useAdminAuthStore';

const AdminProtectedRoute = ({ children, fallback }) => {
  const isAuthenticated = useAdminAuthStore((state) => state.isAuthenticated);

  if (!isAuthenticated) {
    return <Navigate to={fallback} replace />;
  }

  return children ? children : <Outlet />;
};

export default AdminProtectedRoute;
