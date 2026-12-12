import { render, screen } from '@testing-library/react';

import { App } from './App';

import { validConfig, welcomeMessage } from '@/test/mocks/handlers';

describe('App', () => {
  it('renders the application heading', async () => {
    render(<App config={validConfig} />);
    expect(
      await screen.findByRole('heading', { level: 1, name: welcomeMessage }),
    ).toBeInTheDocument();
    expect(screen.getByText('Hello Software Testing')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Login' })).toBeInTheDocument();
  });
});
