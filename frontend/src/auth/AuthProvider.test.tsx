import { Auth0Provider } from '@auth0/auth0-react';
import { act, render, screen } from '@testing-library/react';
import { use } from 'react';

import { AuthProvider } from './AuthProvider';
import { ReturnPathContext } from './returnPath';

import { ConfigProvider } from '@/config/ConfigContext';
import { validConfig } from '@/test/mocks/handlers';

vi.mock('@auth0/auth0-react', () => ({
  Auth0Provider: vi.fn(({ children }: { children: React.ReactNode }) => children),
}));

describe('AuthProvider', () => {
  it('uses the config, keeps tokens in memory and uses refresh tokens', () => {
    const { domain, clientId, audience, redirectUri, scope } = validConfig.idp.auth0;
    render(
      <ConfigProvider config={validConfig}>
        <AuthProvider>
          <p>child</p>
        </AuthProvider>
      </ConfigProvider>,
    );
    expect(screen.getByText('child')).toBeInTheDocument();
    expect(vi.mocked(Auth0Provider).mock.lastCall?.[0]).toMatchObject({
      domain,
      clientId,
      authorizationParams: { redirect_uri: redirectUri, audience, scope },
      cacheLocation: 'memory',
      useRefreshTokens: true,
      useRefreshTokensFallback: true,
      authorizeTimeoutInSeconds: 10,
    });
  });

  it.each([
    [{ from: '/profile' }, 'returns to /profile'],
    [{ from: '//evil.example' }, 'returns to nothing'],
    [undefined, 'returns to nothing'],
  ])('after the callback with appState %j it %s', (appState, expected) => {
    function Probe() {
      return <p>returns to {use(ReturnPathContext).returnPath ?? 'nothing'}</p>;
    }
    window.history.replaceState({}, '', '/?code=abc&state=def');
    render(
      <ConfigProvider config={validConfig}>
        <AuthProvider>
          <Probe />
        </AuthProvider>
      </ConfigProvider>,
    );
    act(() => {
      vi.mocked(Auth0Provider).mock.lastCall?.[0].onRedirectCallback?.(appState);
    });
    expect(window.location.search).toBe('');
    expect(screen.getByText(expected)).toBeInTheDocument();
  });
});
