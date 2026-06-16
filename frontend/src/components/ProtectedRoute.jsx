import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { PageLoader } from './ui.jsx';

export default function ProtectedRoute({ children, roles }) {
  const { user, loading } = useAuth();
  if (loading) return <PageLoader />;
  if (!user) return <Navigate to="/login" replace />;
  if (roles && !roles.includes(user.role)) {
    return (
      <div className="flex flex-col items-center justify-center gap-2 py-24 text-center px-6">
        <span className="text-4xl mb-1">🚫</span>
        <p className="font-semibold text-gray-900">Access denied</p>
        <p className="text-sm text-gray-500">You don't have permission to view this page.</p>
      </div>
    );
  }
  return children;
}
