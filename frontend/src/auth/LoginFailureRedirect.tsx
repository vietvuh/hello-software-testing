import { useAuth0 } from '@auth0/auth0-react';
import { useEffect } from 'react';
import { useNavigate } from 'react-router';

import { isLoginCallback, loginFailedState, silentReturnPath } from './loginFailure';
import { returnPathFrom } from './returnPath';

/**
 * A failed callback (cancel, Auth0 error, wrong state, refused code) goes to the login page.
 * The SDK leaves the callback parameters in the address then, so they are removed here.
 */
export function LoginFailureRedirect() {
  const { error } = useAuth0();
  const navigate = useNavigate();

  useEffect(() => {
    const { pathname, search, hash } = window.location;
    if (!error || !isLoginCallback(search)) return;
    window.history.replaceState(window.history.state, '', pathname + hash);
    // The user did not start the silent check, so it shows no message.
    const returnTo = silentReturnPath(error);
    if (returnTo) {
      void navigate(returnTo, { replace: true });
      return;
    }
    // Keep where the user was going, for the next attempt.
    const from = returnPathFrom((error as { appState?: unknown }).appState);
    void navigate('/login', { replace: true, state: { ...loginFailedState, from } });
  }, [error, navigate]);

  return null;
}
