/* eslint-disable react-refresh/only-export-components -- route table, not a component module; lazy pages are not exported */
import { lazy } from 'react';
import { createHashRouter, type RouteObject } from 'react-router';

import { RequireAuth } from '@/auth/RequireAuth';
import { AppLayout } from '@/layouts/AppLayout';

const LandingPage = lazy(() =>
  import('@/pages/LandingPage').then((m) => ({ default: m.LandingPage })),
);
const LoginPage = lazy(() => import('@/pages/LoginPage').then((m) => ({ default: m.LoginPage })));
const ProfilePage = lazy(() =>
  import('@/pages/ProfilePage').then((m) => ({ default: m.ProfilePage })),
);
const NotFoundPage = lazy(() =>
  import('@/pages/NotFoundPage').then((m) => ({ default: m.NotFoundPage })),
);

export const routes: RouteObject[] = [
  {
    path: '/',
    element: <AppLayout />,
    children: [
      { index: true, element: <LandingPage /> },
      { path: 'login', element: <LoginPage /> },
      { element: <RequireAuth />, children: [{ path: 'profile', element: <ProfilePage /> }] },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
];

export const createAppRouter = () => createHashRouter(routes);
