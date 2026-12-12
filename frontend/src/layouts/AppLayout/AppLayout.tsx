import Box from '@mui/material/Box';
import { Suspense } from 'react';
import { Outlet, useLocation } from 'react-router';

import { TopBar } from './TopBar';

import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadingState } from '@/components/LoadingState';

/** Top bar plus the page area. The boundary is keyed by path so an error clears on navigation. */
export function AppLayout() {
  const { pathname } = useLocation();
  return (
    <>
      <TopBar />
      <Box component="main" sx={{ p: 3 }}>
        <ErrorBoundary key={pathname}>
          <Suspense fallback={<LoadingState />}>
            <Outlet />
          </Suspense>
        </ErrorBoundary>
      </Box>
    </>
  );
}
