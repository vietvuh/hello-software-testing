import { useAuth0 } from '@auth0/auth0-react';
import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router';

import { hasHintCookie } from './hintCookie';
import { isLoginCallback, SILENT_LOGIN_PATHS, type SilentLoginState } from './loginFailure';

import { useConfig } from '@/config/useConfig';

/**
 * The hidden check also fails when the browser blocks the Auth0 cookie in an iframe. The SDK
 * removes the hint cookie on `login_required`, so "had it, lost it, not signed in" means: ask
 * once more with a full-page `prompt=none`. Returns true while the app is leaving for Auth0.
 */
export function useSilentLoginFallback(): boolean {
  const { clientId } = useConfig().idp.auth0;
  const { isAuthenticated, isLoading, loginWithRedirect } = useAuth0();
  const { pathname } = useLocation();
  // Read on the first render, before the SDK can remove it.
  const [hadHint] = useState(() => hasHintCookie(clientId));
  const [redirecting, setRedirecting] = useState<boolean>();
  const started = useRef(false);

  // Decided once, as soon as the SDK has finished loading.
  if (redirecting === undefined && !isLoading) {
    setRedirecting(
      hadHint &&
        !hasHintCookie(clientId) &&
        !isAuthenticated &&
        !isLoginCallback(window.location.search) &&
        SILENT_LOGIN_PATHS.includes(pathname),
    );
  }

  useEffect(() => {
    if (!redirecting || started.current) return;
    started.current = true;
    const appState: SilentLoginState = { silent: true, from: pathname };
    loginWithRedirect({ authorizationParams: { prompt: 'none' }, appState }).catch(() => {
      setRedirecting(false);
    });
  }, [redirecting, pathname, loginWithRedirect]);

  return redirecting === true;
}
