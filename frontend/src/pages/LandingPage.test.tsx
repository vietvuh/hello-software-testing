import { screen } from '@testing-library/react';

import { LandingPage } from './LandingPage';

import { signedIn } from '@/test/authStub';
import { welcomeMessage } from '@/test/mocks/handlers';
import { renderWithProviders } from '@/test/utils';

describe('LandingPage', () => {
  it('shows the welcome message from the backend', async () => {
    renderWithProviders(<LandingPage />);
    expect(
      await screen.findByRole('heading', { level: 1, name: welcomeMessage }),
    ).toBeInTheDocument();
  });

  it('shows only the loading state while the silent login runs', () => {
    renderWithProviders(<LandingPage />, { auth: { isLoading: true } });
    expect(screen.getByRole('status', { name: 'Loading content' })).toBeInTheDocument();
    expect(screen.queryByRole('heading')).not.toBeInTheDocument();
  });

  it('greets a signed-in user instead of showing the welcome message', async () => {
    renderWithProviders(<LandingPage />, { auth: signedIn });
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Hello Test User' }),
    ).toBeInTheDocument();
    expect(screen.queryByText(welcomeMessage)).not.toBeInTheDocument();
  });
});
