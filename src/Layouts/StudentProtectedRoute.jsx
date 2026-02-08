import { Navigate, useLocation } from 'react-router-dom';
import { useStudentAuthStore } from '../store/useStudentAuthStore';

const StudentProtectedRoute = ({ children, fallback = "/quiz" }) => {
    const student = useStudentAuthStore((state) => state.student);
    const isAuthenticated = useStudentAuthStore((state) => state.isAuthenticated);
    const location = useLocation();

    if (!isAuthenticated || !student) {
        return <Navigate to={fallback} state={{ from: location }} replace />;
    }

    return children;
};

export default StudentProtectedRoute;
