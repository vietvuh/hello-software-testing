import { render, screen } from '@testing-library/react';

import { Providers } from './providers';

import { validConfig, welcomeMessage } from '@/test/mocks/handlers';

describe('Providers', () => {
  it('renders the shell with the config and keeps one query client across re-renders', async () => {
    const { rerender } = render(<Providers config={validConfig} />);
    expect(await screen.findByRole('heading', { level: 1, name: welcomeMessage })).toBeVisible();
    const router = screen.getByRole('main');
    rerender(<Providers config={validConfig} />);
    // Same router and tree instance: the main element is not remounted.
    expect(screen.getByRole('main')).toBe(router);
    expect(screen.getByRole('heading', { level: 1, name: welcomeMessage })).toBeVisible();
  });
});
