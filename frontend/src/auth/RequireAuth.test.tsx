import { render, screen } from '@testing-library/react';
import { createMemoryRouter, useLocation } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { RequireAuth } from './RequireAuth';

import { AuthStubProvider, signedIn, signedOut, type AuthStubValue } from '@/test/authStub';

function Login() {
  const state = useLocation().state as { from?: string } | null;
  return <p>login page, from {state?.from}</p>;
}

function open(auth: AuthStubValue) {
  const router = createMemoryRouter(
    [
      { path: '/', element: <p>home</p> },
      { path: '/login', element: <Login /> },
      { element: <RequireAuth />, children: [{ path: '/profile', element: <p>secret</p> }] },
    ],
    { initialEntries: ['/', '/profile'], initialIndex: 1 },
  );
  render(
    <AuthStubProvider value={auth}>
      <RouterProvider router={router} />
    </AuthStubProvider>,
  );
  return router;
}

describe('RequireAuth', () => {
  it('shows the page to a signed-in user', () => {
    open(signedIn);
    expect(screen.getByText('secret')).toBeInTheDocument();
  });

  it('neither shows the page nor redirects while the SDK is loading', () => {
    const router = open({ isLoading: true });
    expect(screen.getByRole('status', { name: 'Loading content' })).toBeInTheDocument();
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
    expect(router.state.location.pathname).toBe('/profile');
  });

  it('sends a visitor to the login page, replacing the history entry', async () => {
    const router = open(signedOut);
    expect(await screen.findByText('login page, from /profile')).toBeInTheDocument();
    expect(screen.queryByText('secret')).not.toBeInTheDocument();
    await router.navigate(-1);
    expect(await screen.findByText('home')).toBeInTheDocument();
  });
});
