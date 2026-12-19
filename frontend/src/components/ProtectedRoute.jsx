import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from './Loader';

// =============================================================
//  Route protégée (côté front)
//  - pas connecté           -> redirection vers /login
//  - mauvais rôle           -> redirection vers son propre espace
//  - sinon                  -> on affiche la page enfant (<Outlet />)
// =============================================================
const ProtectedRoute = ({ role }) => {
  const { user, loading } = useAuth();

  if (loading) return <Loader full />;

  if (!user) return <Navigate to="/login" replace />;

  if (role && user.role !== role) {
    return <Navigate to={user.role === 'admin' ? '/admin' : '/patient'} replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
