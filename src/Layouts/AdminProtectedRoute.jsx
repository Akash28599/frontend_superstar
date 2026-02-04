import { Navigate } from 'react-router-dom';
import { useAdminAuthStore } from '../store/useAdminAuthStore';

const AdminProtectedRoute = ({ children }) => {
  const isAuthenticated = useAdminAuthStore(
    (state) => state.isAuthenticated
  );

  if (!isAuthenticated) {
    return <Navigate to="/quiz/admin/auth" replace />;
  }

  return children;
};

export default AdminProtectedRoute;
