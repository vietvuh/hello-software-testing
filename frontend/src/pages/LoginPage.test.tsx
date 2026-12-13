import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { LoginPage } from './LoginPage';

import { LOGIN_FAILED_MESSAGE } from '@/auth/loginFailure';
import { signedIn } from '@/test/authStub';
import { renderWithProviders } from '@/test/utils';

const loginButton = () => screen.getByRole('button', { name: 'Login' });

describe('LoginPage', () => {
  it('shows its heading and a Login button, with no alert and no fetch', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderWithProviders(<LoginPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Login' })).toBeInTheDocument();
    expect(loginButton()).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it('starts the login on click', async () => {
    const loginWithRedirect = vi.fn(() => Promise.resolve());
    renderWithProviders(<LoginPage />, { auth: { loginWithRedirect } });
    await userEvent.click(loginButton());
    expect(loginWithRedirect).toHaveBeenCalledOnce();
  });

  it('asks to return to the profile page when the guard sent the user here', async () => {
    const loginWithRedirect = vi.fn(() => Promise.resolve());
    renderWithProviders(<></>, { fullApp: true, route: '/profile', auth: { loginWithRedirect } });
    await userEvent.click(await screen.findByRole('button', { name: 'Login' }));
    expect(loginWithRedirect).toHaveBeenCalledExactlyOnceWith({ appState: { from: '/profile' } });
  });

  it('shows the message when the login cannot start', async () => {
    const loginWithRedirect = vi.fn(() => Promise.reject(new Error('secret detail')));
    renderWithProviders(<LoginPage />, { auth: { loginWithRedirect } });
    await userEvent.click(loginButton());
    expect(await screen.findByRole('alert')).toHaveTextContent(LOGIN_FAILED_MESSAGE);
    expect(screen.queryByText(/secret detail/)).not.toBeInTheDocument();
  });

  it('shows only the loading state while the SDK is loading', () => {
    renderWithProviders(<LoginPage />, { auth: { isLoading: true } });
    expect(screen.getByRole('status', { name: 'Loading content' })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Login' })).not.toBeInTheDocument();
  });

  it('sends a signed-in user to the landing page', async () => {
    renderWithProviders(<></>, { fullApp: true, route: '/login', auth: signedIn });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Hello Test User' }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Login' })).not.toBeInTheDocument();
  });
});
