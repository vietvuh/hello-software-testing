/** The one message for every failed login, with no technical details (DEC-33). */
export const LOGIN_FAILED_MESSAGE = 'Login did not complete. Please try again.';

/** Router state that tells the login page to show the message. */
export const loginFailedState = { loginFailed: true };

export function isLoginFailedState(state: unknown): boolean {
  return typeof state === 'object' && state !== null && 'loginFailed' in state;
}

/** The pages that try to restore a session, and may be returned to (DEC-38 adds Profile). */
export const SILENT_LOGIN_PATHS = ['/', '/login', '/profile'];

/** Kept by the SDK across the full-page check, and attached to its error. */
export interface SilentLoginState {
  silent: true;
  /**
   * The page the check started from. Not named `returnTo`: the SDK writes that one into the
   * address after a successful login, as a path and not as a hash route.
   */
  from: string;
}

/** The page to go back to when `error` is from the full-page silent check, else null. */
export function silentReturnPath(error: unknown): string | null {
  const { appState } = error as { appState?: Partial<SilentLoginState> };
  const { silent, from } = appState ?? {};
  return silent === true && from && SILENT_LOGIN_PATHS.includes(from) ? from : null;
}

/** True when the address is an answer from the identity provider. */
export function isLoginCallback(search: string): boolean {
  const params = new URLSearchParams(search);
  return params.has('state') && (params.has('code') || params.has('error'));
}
