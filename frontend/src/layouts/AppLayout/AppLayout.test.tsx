import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { lazy } from 'react';
import { createMemoryRouter, type RouteObject } from 'react-router';
import { RouterProvider } from 'react-router/dom';

import { AppLayout } from './AppLayout';

import { ConfigProvider } from '@/config/ConfigContext';
import { AppThemeProvider } from '@/theme/AppThemeProvider';
import { AuthStubProvider } from '@/test/authStub';
import { renderWithProviders } from '@/test/utils';
import { validConfig, welcomeMessage } from '@/test/mocks/handlers';

const fullAppRows: [string, string][] = [
  ['/', welcomeMessage],
  ['/login', 'Login'],
  // A visitor is sent on to the login page.
  ['/profile', 'Login'],
  ['/nope', 'Not found'],
];

function renderRoutes(children: RouteObject[], initialEntries = ['/']) {
  const router = createMemoryRouter([{ path: '/', element: <AppLayout />, children }], {
    initialEntries,
  });
  return render(
    <ConfigProvider config={validConfig}>
      <AppThemeProvider>
        <AuthStubProvider>
          <RouterProvider router={router} />
        </AuthStubProvider>
      </AppThemeProvider>
    </ConfigProvider>,
  );
}

describe('AppLayout', () => {
  it.each(fullAppRows)('route %s shows one h1, the top bar and main', async (route, heading) => {
    renderWithProviders(<></>, { fullApp: true, route });
    const main = screen.getByRole('main');
    expect(await within(main).findByRole('heading', { level: 1, name: heading })).toBeVisible();
    expect(screen.getAllByRole('heading', { level: 1 })).toHaveLength(1);
    expect(screen.getByText('Hello Software Testing')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Switch to (dark|light) theme$/ })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Login' })).toBeVisible();
  });

  it('navigates to /login when the Login button is clicked', async () => {
    renderWithProviders(<></>, { fullApp: true });
    await screen.findByRole('heading', { level: 1, name: welcomeMessage });
    await userEvent.click(screen.getByRole('link', { name: 'Login' }));
    expect(await screen.findByRole('heading', { level: 1, name: 'Login' })).toBeVisible();
  });

  it('keeps the top bar when a page throws and recovers after navigation', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    function Boom(): never {
      throw new Error('boom');
    }
    const router = createMemoryRouter(
      [
        {
          path: '/',
          element: <AppLayout />,
          children: [
            { index: true, element: <Boom /> },
            { path: 'ok', element: <h1>Fine</h1> },
          ],
        },
      ],
      { initialEntries: ['/'] },
    );
    render(
      <ConfigProvider config={validConfig}>
        <AppThemeProvider>
          <AuthStubProvider>
            <RouterProvider router={router} />
          </AuthStubProvider>
        </AppThemeProvider>
      </ConfigProvider>,
    );
    expect(await screen.findByRole('alert')).toBeVisible();
    expect(screen.queryByText('boom')).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Login' })).toBeVisible();
    await router.navigate('/ok');
    expect(await screen.findByRole('heading', { name: 'Fine' })).toBeVisible();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('shows the loading state while a lazy page is pending', async () => {
    let release: (() => void) | undefined;
    const Pending = lazy(
      () =>
        new Promise<{ default: () => React.JSX.Element }>((resolve) => {
          release = () => {
            resolve({ default: () => <h1>Loaded</h1> });
          };
        }),
    );
    renderRoutes([{ index: true, element: <Pending /> }]);
    expect(await screen.findByRole('status', { name: 'Loading content' })).toBeVisible();
    expect(screen.getByText('Hello Software Testing')).toBeVisible();
    release?.();
    expect(await screen.findByRole('heading', { name: 'Loaded' })).toBeVisible();
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });
});
