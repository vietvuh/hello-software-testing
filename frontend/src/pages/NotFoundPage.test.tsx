import { screen } from '@testing-library/react';

import { NotFoundPage } from './NotFoundPage';

import { renderWithProviders } from '@/test/utils';

describe('NotFoundPage', () => {
  it('renders its heading and calls no fetch', () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch');
    renderWithProviders(<NotFoundPage />);
    expect(screen.getByRole('heading', { level: 1, name: 'Not found' })).toBeInTheDocument();
    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
