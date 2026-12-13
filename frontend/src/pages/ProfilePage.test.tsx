import { screen, waitFor } from '@testing-library/react';

import { ProfilePage } from './ProfilePage';

import { signedIn } from '@/test/authStub';
import { renderWithProviders } from '@/test/utils';

describe('ProfilePage', () => {
  it('renders its heading and the card, and calls no fetch', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderWithProviders(<ProfilePage />, { auth: signedIn });
    expect(screen.getByRole('heading', { level: 1, name: 'Profile' })).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Profile picture' })).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByRole('group', { name: 'Session expires' })).toHaveTextContent(
        'Not provided',
      );
    });
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
