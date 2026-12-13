import { Auth0Provider } from '@auth0/auth0-react';
import type { ReactNode } from 'react';

import { useConfig } from '@/config/useConfig';

/** How long the hidden check may take before the visitor view is shown (DEC-34). */
const SILENT_TIMEOUT_SECONDS = 10;

/** Authorization Code flow with PKCE, configured from config.json. Tokens stay in memory. */
export function AuthProvider({ children }: { children: ReactNode }) {
  const { domain, clientId, audience, redirectUri, scope } = useConfig().idp.auth0;
  return (
    <Auth0Provider
      domain={domain}
      clientId={clientId}
      authorizationParams={{ redirect_uri: redirectUri, audience, scope }}
      cacheLocation="memory"
      useRefreshTokens
      // After a reload there is no refresh token: ask the Auth0 session in a hidden iframe.
      useRefreshTokensFallback
      authorizeTimeoutInSeconds={SILENT_TIMEOUT_SECONDS}
    >
      {children}
    </Auth0Provider>
  );
}
