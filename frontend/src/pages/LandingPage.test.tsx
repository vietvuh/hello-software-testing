import { screen } from '@testing-library/react';

import { LandingPage } from './LandingPage';

import { renderWithProviders } from '@/test/utils';

describe('LandingPage', () => {
  it('renders its heading and calls no fetch', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderWithProviders(<LandingPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Welcome' })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
