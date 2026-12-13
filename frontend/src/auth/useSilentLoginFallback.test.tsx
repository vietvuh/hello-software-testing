import { renderHook, waitFor } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router';

import { useSilentLoginFallback } from './useSilentLoginFallback';

import { ConfigProvider } from '@/config/ConfigContext';
import { AuthStubProvider, signedIn, signedOut, type AuthStubValue } from '@/test/authStub';
import { validConfig } from '@/test/mocks/handlers';

const hint = `auth0.${validConfig.idp.auth0.clientId}.is.authenticated`;
const setHint = (value: boolean) => {
  document.cookie = value ? `${hint}=true` : `${hint}=; max-age=0`;
};

interface Load {
  route?: string;
  /** The hint cookie when the app starts, and when the SDK has finished. */
  hint?: [atStart: boolean, afterwards: boolean];
  result?: AuthStubValue;
  loginWithRedirect?: () => Promise<void>;
}

/** Runs the hook through a fresh load: SDK loading first, then its result. */
function load({
  route = '/',
  hint: [atStart, afterwards] = [true, false],
  result = signedOut,
  loginWithRedirect = vi.fn(() => Promise.resolve()),
}: Load = {}) {
  setHint(atStart);
  let auth: AuthStubValue = { isLoading: true, loginWithRedirect };
  const view = renderHook(() => useSilentLoginFallback(), {
    wrapper: ({ children }: { children: ReactNode }) => (
      <ConfigProvider config={validConfig}>
        <AuthStubProvider value={auth}>
          <MemoryRouter initialEntries={[route]}>{children}</MemoryRouter>
        </AuthStubProvider>
      </ConfigProvider>
    ),
  });
  setHint(afterwards);
  auth = { ...result, loginWithRedirect };
  view.rerender();
  return { view, loginWithRedirect };
}

afterEach(() => {
  setHint(false);
  window.history.replaceState({}, '', '/');
});

describe('useSilentLoginFallback', () => {
  it.each(['/', '/login', '/profile'])('asks once with prompt=none from %s', (route) => {
    const { view, loginWithRedirect } = load({ route });
    expect(view.result.current).toBe(true);
    view.rerender();
    expect(loginWithRedirect).toHaveBeenCalledExactlyOnceWith({
      authorizationParams: { prompt: 'none' },
      appState: { silent: true, from: route },
    });
  });

  it.each<[string, Load]>([
    ['there was no hint', { hint: [false, false] }],
    ['the SDK kept the hint (timeout, consent_required)', { hint: [true, true] }],
    ['the hidden check signed the user in', { result: signedIn }],
    ['the page has no silent login', { route: '/nowhere' }],
  ])('does nothing when %s', (_, options) => {
    const { view, loginWithRedirect } = load(options);
    expect(view.result.current).toBe(false);
    expect(loginWithRedirect).not.toHaveBeenCalled();
  });

  it('does nothing on a callback address', () => {
    window.history.replaceState({}, '', '/?code=abc&state=def');
    const { loginWithRedirect } = load();
    expect(loginWithRedirect).not.toHaveBeenCalled();
  });

  it('gives the page back when the redirect cannot start', async () => {
    const { view } = load({ loginWithRedirect: () => Promise.reject(new Error('offline')) });
    await waitFor(() => {
      expect(view.result.current).toBe(false);
    });
  });
});
