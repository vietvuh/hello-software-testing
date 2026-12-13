import { Auth0Provider, type AppState } from '@auth0/auth0-react';
import { useCallback, useMemo, useState, type ReactNode } from 'react';

import { ReturnPathContext, returnPathFrom, type ReturnPath } from './returnPath';

import { useConfig } from '@/config/useConfig';

/** How long the hidden check may take before the visitor view is shown (DEC-34). */
const SILENT_TIMEOUT_SECONDS = 10;

/** Authorization Code flow with PKCE, configured from config.json. Tokens stay in memory. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { domain, clientId, audience, redirectUri, scope } = useConfig().idp.auth0;
  const [returnPath, setReturnPath] = useState<ReturnPath>();
  const clear = useCallback(() => {
    setReturnPath(undefined);
  }, []);
  const pending = useMemo(() => ({ returnPath, clear }), [returnPath, clear]);

  /**
   * Runs after a successful login callback. Removes `code` and `state` as the SDK would, and
   * leaves the navigation to the router: it does not notice a `replaceState`.
   */
  const onRedirectCallback = useCallback((appState?: AppState) => {
    window.history.replaceState({}, document.title, window.location.pathname);
    setReturnPath(returnPathFrom(appState));
  }, []);

  return (
    <Auth0Provider
      onRedirectCallback={onRedirectCallback}
      domain={domain}
      clientId={clientId}
      authorizationParams={{ redirect_uri: redirectUri, audience, scope }}
      cacheLocation="memory"
      useRefreshTokens
      // After a reload there is no refresh token: ask the Auth0 session in a hidden iframe.
      useRefreshTokensFallback
      authorizeTimeoutInSeconds={SILENT_TIMEOUT_SECONDS}
    >
      <ReturnPathContext value={pending}>{children}</ReturnPathContext>
    </Auth0Provider>
  );
}
