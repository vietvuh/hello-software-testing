import { screen } from '@testing-library/react';

import { LoginPage } from './LoginPage';

import { renderWithProviders } from '@/test/utils';

describe('LoginPage', () => {
  it('renders its heading and calls no fetch', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderWithProviders(<LoginPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Login' })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
