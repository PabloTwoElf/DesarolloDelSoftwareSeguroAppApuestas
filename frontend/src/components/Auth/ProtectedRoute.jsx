import { useAuth } from '../../hooks/useAuth';

export default function ProtectedRoute({ children, requiredRole }) {
  const { isAuthenticated, rol, login } = useAuth();
  if (!isAuthenticated) {
    login();
    return null;
  }
  if (requiredRole && rol !== requiredRole) {
    return (
      <div className="min-h-screen flex items-center justify-center text-stone-700">
        Sin permisos para esta sección
      </div>
    );
  }
  return children;
}
