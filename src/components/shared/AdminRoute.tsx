import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '@/hooks/useAuth';
import { ROUTES } from '@/constants/routes';

export function AdminRoute() {
  const { user, isAdmin } = useAuth();
  if (!user) return <Navigate to={ROUTES.LOGIN} replace />;
  if (!isAdmin) return <Navigate to={ROUTES.PROFILE} replace />;
  return <Outlet />;
}
