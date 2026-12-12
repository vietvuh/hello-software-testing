import { screen } from '@testing-library/react';

import { LandingPage } from './LandingPage';

import { welcomeMessage } from '@/test/mocks/handlers';
import { renderWithProviders } from '@/test/utils';

describe('LandingPage', () => {
  it('shows the welcome message from the backend', async () => {
    renderWithProviders(<LandingPage />);
    expect(
      await screen.findByRole('heading', { level: 1, name: welcomeMessage }),
    ).toBeInTheDocument();
  });
});
