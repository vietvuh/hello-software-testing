import Box from '@mui/material/Box';
import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router';

import { TopBar } from './TopBar';

import { LoginFailureRedirect } from '@/auth/LoginFailureRedirect';
import { useReturnAfterLogin } from '@/auth/useReturnAfterLogin';
import { useSilentLoginFallback } from '@/auth/useSilentLoginFallback';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadingState } from '@/components/LoadingState';

/** Top bar plus the page area. The boundary is keyed by path so an error clears on navigation. */
export function AppLayout() {
  const { pathname } = useLocation();
  // While the app leaves for the full-page silent check, show neither view.
  const redirecting = useSilentLoginFallback();
  const returning = useReturnAfterLogin();
  return (
    <>
      <LoginFailureRedirect />
      <TopBar busy={redirecting} />
      <Box component="main" sx={{ p: 3 }}>
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<LoadingState />}>
            {redirecting || returning ? <LoadingState /> : <Outlet />}
          </Suspense>
        </ErrorBoundary>
      </Box>
    </>
  );
}
