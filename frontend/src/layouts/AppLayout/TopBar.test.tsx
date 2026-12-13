import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import { TopBar } from './TopBar';

import { signedIn } from '@/test/authStub';
import { validConfig } from '@/test/mocks/handlers';
import { renderWithProviders } from '@/test/utils';

describe('TopBar', () => {
  it('offers Login to a visitor', () => {
    renderWithProviders(<TopBar />);
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Profile' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Logout' })).not.toBeInTheDocument();
  });

  it('offers Profile and Logout instead of Login when signed in, returning to the redirect URI', async () => {
    const logout = vi.fn(() => Promise.resolve());
    renderWithProviders(<TopBar />, { auth: { ...signedIn, logout } });
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Profile' })).toHaveAttribute('href', '/profile');
    await userEvent.click(screen.getByRole('button', { name: 'Logout' }));
    expect(logout).toHaveBeenCalledWith({
      logoutParams: { returnTo: validConfig.idp.auth0.redirectUri },
    });
  });

  it('shows neither while the SDK is loading', () => {
    renderWithProviders(<TopBar />, { auth: { isLoading: true } });
    expect(screen.queryByRole('link', { name: 'Login' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Logout' })).not.toBeInTheDocument();
  });
});
