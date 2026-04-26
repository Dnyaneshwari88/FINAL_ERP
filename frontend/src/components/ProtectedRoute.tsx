import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

const ProtectedRoute = ({ children, allowedRoles }: ProtectedRouteProps) => {
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('user');

  // Not logged in - redirect to login
  if (!token) {
    return <Navigate to="/auth/login" replace />;
  }

  // Check user role if roles are specified
  if (allowedRoles && userStr) {
    try {
      const user = JSON.parse(userStr);
      
      // User doesn't have required role
      if (!allowedRoles.includes(user.role)) {
        // Redirect to their appropriate dashboard
        if (user.role === 'Admin') return <Navigate to="/admin/dashboard" replace />;
        if (user.role === 'Rector') return <Navigate to="/rector/dashboard" replace />;
        if (user.role === 'Student') return <Navigate to="/student/dashboard" replace />;
        
        // Fallback
        return <Navigate to="/auth/login" replace />;
      }
    } catch (error) {
      console.error('Error parsing user data:', error);
      return <Navigate to="/auth/login" replace />;
    }
  }

  // User is authenticated and authorized
  return <>{children}</>;
};

export default ProtectedRoute;