import { screen } from '@testing-library/react';

import { ProfilePage } from './ProfilePage';

import { renderWithProviders } from '@/test/utils';

describe('ProfilePage', () => {
  it('renders its heading and calls no fetch', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderWithProviders(<ProfilePage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Profile' })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
