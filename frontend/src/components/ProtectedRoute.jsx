import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { token, customer, role } = useAuth();

  if (!token || !customer) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(role)) {
    const fallbackRoute = role === 'agent' || role === 'admin' ? '/agent' : '/my-parcels';
    return <Navigate to={fallbackRoute} replace />;
  }

  return children;
}
