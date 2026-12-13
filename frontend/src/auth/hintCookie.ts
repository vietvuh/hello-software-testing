/**
 * The SDK writes `auth0.<clientId>.is.authenticated=true` (and a `_legacy_` copy) on the app's
 * domain after a login, and removes it on logout or `login_required`. It holds no token.
 */
export function hasHintCookie(clientId: string): boolean {
  const hint = `auth0.${clientId}.is.authenticated=true`;
  return document.cookie
    .split('; ')
    .some((cookie) => cookie === hint || cookie === `_legacy_${hint}`);
}
