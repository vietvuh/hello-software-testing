import { render, screen } from '@testing-library/react';

import { App } from './App';

import { validConfig, welcomeMessage } from '@/test/mocks/handlers';

describe('App', () => {
  it('renders the application heading', async () => {
    render(<App config={validConfig} />);
    expect(
      // The page is lazy loaded, which can take over a second on a busy machine.
      await screen.findByRole('heading', { level: 1, name: welcomeMessage }, { timeout: 5000 }),
    ).toBeInTheDocument();
    expect(screen.getByText('Hello Software Testing')).toBeInTheDocument();
    expect(await screen.findByRole('link', { name: 'Login' })).toBeInTheDocument();
  });
});
