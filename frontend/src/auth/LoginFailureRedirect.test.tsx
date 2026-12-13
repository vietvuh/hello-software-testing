import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { LOGIN_FAILED_MESSAGE } from './loginFailure';

import { renderWithProviders } from '@/test/utils';
import { welcomeMessage } from '@/test/mocks/handlers';

const error = new Error('access_denied: User did not authorize the request');

function openCallback(search: string) {
  window.history.replaceState({}, '', `/${search}`);
}

afterEach(() => {
  window.history.replaceState({}, '', '/');
});

describe('failed login callback', () => {
  it.each(['?error=access_denied&state=abc', '?code=forged&state=forged'])(
    'goes to the login page with the message and removes %s',
    async (search) => {
      openCallback(search);
      renderWithProviders(<></>, { fullApp: true, auth: { error } });
      expect(await screen.findByRole('alert')).toHaveTextContent(LOGIN_FAILED_MESSAGE);
      expect(screen.getByRole('heading', { level: 1, name: 'Login' })).toBeInTheDocument();
      expect(screen.queryByText(/access_denied/)).not.toBeInTheDocument();
      expect(window.location.search).toBe('');
    },
  );

  it('shows no message when the full-page silent check is refused', async () => {
    openCallback('?error=login_required&state=abc');
    const silent = Object.assign(new Error('Login required'), {
      appState: { silent: true, from: '/' },
    });
    renderWithProviders(<></>, { fullApp: true, route: '/login', auth: { error: silent } });
    expect(
      await screen.findByRole('heading', { level: 1, name: welcomeMessage }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(window.location.search).toBe('');
  });

  it('keeps the return path for the next attempt', async () => {
    openCallback('?error=access_denied&state=abc');
    const cancelled = Object.assign(new Error('access_denied'), { appState: { from: '/profile' } });
    const loginWithRedirect = vi.fn(() => Promise.resolve());
    renderWithProviders(<></>, { fullApp: true, auth: { error: cancelled, loginWithRedirect } });
    expect(await screen.findByRole('alert')).toHaveTextContent(LOGIN_FAILED_MESSAGE);
    await userEvent.click(screen.getByRole('button', { name: 'Login' }));
    expect(loginWithRedirect).toHaveBeenCalledExactlyOnceWith({ appState: { from: '/profile' } });
  });

  it.each([
    ['an error with no callback in the address', '', error],
    ['a callback that succeeded', '?code=abc&state=def', undefined],
  ])('stays on the page for %s', async (_, search, authError) => {
    openCallback(search);
    renderWithProviders(<></>, { fullApp: true, auth: { error: authError } });
    expect(
      await screen.findByRole('heading', { level: 1, name: welcomeMessage }),
    ).toBeInTheDocument();
    expect(window.location.search).toBe(search);
  });
});
