import { useAuth0 } from '@auth0/auth0-react';
import { Navigate, Outlet, useLocation } from 'react-router';

import { LoadingState } from '@/components/LoadingState';

/** Pages below this route are for signed-in users. A visitor goes to the login page. */
export function RequireAuth() {
  const { isAuthenticated, isLoading } = useAuth0();
  const { pathname } = useLocation();

  if (isLoading) return <LoadingState />;
  // `replace`, so Back does not lead to the guarded page and into the redirect again.
  if (!isAuthenticated) return <Navigate to="/login" replace state={{ from: pathname }} />;
  return <Outlet />;
}
