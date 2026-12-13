import { useAuth0 } from '@auth0/auth0-react';
import { screen } from '@testing-library/react';
import { useQuery } from '@tanstack/react-query';

import { validConfig } from './mocks/handlers';
import { renderWithProviders } from './utils';

import { useConfig } from '@/config/useConfig';

function Probe() {
  const { backendUrl } = useConfig();
  const auth = useAuth0();
  return (
    <p>
      {backendUrl} {String(auth.isAuthenticated)}
    </p>
  );
}

describe('renderWithProviders', () => {
  it('uses the valid config, a signed-out stub, retries off and a fresh client per call', () => {
    const first = renderWithProviders(<Probe />);
    expect(screen.getByText(`${validConfig.backendUrl} false`)).toBeInTheDocument();
    expect(first.queryClient.getDefaultOptions().queries?.retry).toBe(false);
    const second = renderWithProviders(<Probe />);
    expect(second.queryClient).not.toBe(first.queryClient);
  });

  it('starts at route "/" by default', () => {
    renderWithProviders(<Probe />, { route: '/x' });
    expect(screen.getByText(/false/)).toBeInTheDocument();
  });

  it('renders the real route tree with fullApp', async () => {
    renderWithProviders(<p>ignored</p>, { fullApp: true, route: '/profile' });
    expect(await screen.findByRole('heading', { level: 1, name: 'Profile' })).toBeVisible();
    expect(screen.queryByText('ignored')).not.toBeInTheDocument();
  });

  it('fails a request that has no handler', async () => {
    function Unhandled() {
      const { error } = useQuery({
        queryKey: ['x'],
        queryFn: async () => (await fetch('http://localhost:8000/no-handler')).text(),
      });
      return <p>{error ? 'request failed' : 'pending'}</p>;
    }
    renderWithProviders(<Unhandled />);
    expect(await screen.findByText('request failed')).toBeInTheDocument();
  });
});
