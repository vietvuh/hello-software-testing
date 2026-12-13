# Design Document

## Overview

The SDK (`@auth0/auth0-react` 2.31.0) already writes the hint cookie and runs the hidden check.
TK-60 turns on one setting it needs, shows the right screens while it runs, and adds the
full-page check. The requirements are in [requirements.md](requirements.md).

Values marked **measured** come from one login and reload on the test tenant, in Chromium, on
`http://localhost:5173`, with the fallback setting switched on in a throwaway copy of the app.

## Where things are kept

| What | Where | Who can read it | Survives a reload |
| --- | --- | --- | --- |
| Access token, ID token | Page memory | The app's JavaScript | No |
| Refresh token | Memory of the SDK's web worker | The worker only | No |
| Hint cookie `is.authenticated` | Cookie on the **app** domain | The app's JavaScript | Yes |
| Auth0 session (`auth0`, `auth0_compat`) | Cookies on the **Auth0** domain | Auth0 only (`HttpOnly`) | Yes |
| `state`, `nonce`, `code_verifier` | `sessionStorage`, only during a redirect login | The app's JavaScript | Removed after the callback |

The hint cookie says "try". The Auth0 session decides.

## How the cookie is written to the application domain

No server writes it: the backend and nginx send no `Set-Cookie`. The SDK writes it **in the
browser**, with `document.cookie`, while the app's page is open. A cookie written that way
belongs to the host of that page, here `localhost`. Auth0 cannot set a cookie for the app's
domain, and the app cannot read Auth0's.

```text
1. The app page (localhost) receives the answer of POST /oauth/token
2. The SDK saves the tokens in memory
3. The same code then writes the hint cookie:  document.cookie = "auth0.<clientId>.is.authenticated=true; expires=…; path=/"
```

In the SDK (`Auth0Client.ts`, after every successful token request):

```ts
this.cookieStorage.save(this.isAuthenticatedCookieName, true, {
  daysUntilExpire: this.sessionCheckExpiryDays, // default 1
  cookieDomain: this.options.cookieDomain,      // not set: the current host
});
```

It writes two cookies, the second with a `_legacy_` prefix for old browsers. **Measured:**

| Attribute | On `http://localhost` (measured) | On `https` (from the SDK source) |
| --- | --- | --- |
| Name | `auth0.<clientId>.is.authenticated`, `_legacy_auth0.<clientId>.is.authenticated` | same |
| Value | `true` | `true` |
| Domain, path | `localhost`, `/` | the app host, `/` |
| `Secure` | no | yes |
| `SameSite` | `Lax` | `None` (legacy one: browser default) |
| `HttpOnly` | no (a script cannot set it) | no |
| Lifetime | 24 hours, renewed by each successful check | same |

It is removed by `logout()`, and by the SDK itself when the hidden check answers
`login_required`.

## How to check it

**In the browser.** DevTools → **Application** (Firefox: **Storage**) → **Cookies** →
`http://localhost:5173`. The two entries appear after a login and disappear after logout.

**In the console** of the app page:

```js
document.cookie.split('; ').filter((c) => c.includes('is.authenticated'));
// after login:  ['_legacy_auth0.<clientId>.is.authenticated=true', 'auth0.<clientId>.is.authenticated=true']
// after logout: []
```

**In a Playwright test**, which also sees the attributes:

```ts
const cookies = await context.cookies(env.appBaseUrl);
const hint = cookies.filter((c) => c.name.endsWith('is.authenticated'));
```

**The other side.** DevTools → Cookies → `https://<auth0 domain>` shows `auth0` and
`auth0_compat`. Deleting them ends the session while the hint stays: the way to try the
"session ended" case by hand.

**The requests.** DevTools → **Network**, filter `authorize` and `token`, then reload. A
working silent login shows the two calls of the next section.

## How the app gets an access token and a refresh token again

The old tokens are gone with the page. Nothing is restored: **new tokens are issued**, because
the browser still has the Auth0 session.

### On a fresh load

```mermaid
sequenceDiagram
    participant App as App (localhost)
    participant Frame as Hidden iframe
    participant Auth0
    App->>App: hint cookie present? (no: stop, visitor)
    App->>App: make state, nonce, code_verifier
    App->>Frame: load /authorize
    Frame->>Auth0: GET /authorize?prompt=none&response_mode=web_message&code_challenge=…<br/>(the browser adds Auth0's session cookie)
    Auth0-->>Frame: page that posts {code, state}
    Frame-->>App: postMessage({code, state})
    App->>Auth0: POST /oauth/token (grant_type=authorization_code, code, code_verifier)
    Auth0-->>App: access_token, id_token, refresh_token, expires_in
    App->>App: keep in memory, rewrite the hint cookie
```

**Measured** on reload: `GET /authorize` with `prompt=none`, `response_mode=web_message` and
`scope=openid profile email offline_access`; then `POST /oauth/token` with `client_id`,
`redirect_uri`, `code_verifier`, `code`, `grant_type=authorization_code`; the answer holds
`access_token`, `refresh_token`, `id_token`, `scope`, `expires_in`, `token_type`. No client
secret anywhere. `localStorage` and `sessionStorage` stay empty.

**The one setting that is missing today.** With refresh tokens, the SDK first looks for a
refresh token. After a reload there is none, and it gives up unless told to use the iframe:

```tsx
<Auth0Provider
  cacheLocation="memory"
  useRefreshTokens
  useRefreshTokensFallback          // new: no refresh token -> hidden check
  authorizeTimeoutInSeconds={10}    // new: DEC-34, the default is 60
  …
>
```

### While the page stays open

From the SDK source; not exercised until an API call needs a token (FT-12).

```text
getAccessTokenSilently()
  ├─ cached access token still valid ──▶ return it, no request
  └─ expired ──▶ worker: POST /oauth/token (grant_type=refresh_token)
                   ├─ ok ──▶ new access token and, by rotation, a new refresh token
                   └─ missing or invalid refresh token ──▶ hidden check, as above
```

### What application code calls

```ts
const { getAccessTokenSilently } = useAuth0();
const token = await getAccessTokenSilently(); // the SDK picks cache, refresh or hidden check
```

The app never reads, stores or sends the refresh token itself.

## Architecture

```text
load ─ no hint ─────────────────────────────▶ visitor
  └─ hint ─▶ SDK: hidden check
                ├─ code ───────────────────▶ signed in ─ on /#/login ─▶ "/"
                ├─ login_required (SDK removes hint) ─▶ full-page check
                │                                         ├─ code ──▶ signed in on "/"
                │                                         └─ error ─▶ visitor, same page
                └─ consent / interaction / timeout ─▶ visitor (hint kept)
```

## Components (`frontend/`)

| File | Change | Requirement |
| --- | --- | --- |
| `src/auth/AuthProvider.tsx` | The two new settings | 2, 4.3, 7 |
| `src/auth/hintCookie.ts` | New: `hasHintCookie(clientId)` | 5 |
| `src/auth/useSilentLoginFallback.ts` | New: the full-page check; true while leaving for Auth0 | 5 |
| `src/layouts/AppLayout/` | Uses the hook: loading state instead of the page, no top-bar button | 3.3, 5 |
| `src/auth/LoginFailureRedirect.tsx` | No message for a failed silent attempt | 5.3 |
| `src/pages/LandingPage.tsx` | `LoadingState` while the SDK is loading | 3.3 |
| `src/pages/LoginPage.tsx` | Signed in: `<Navigate to="/" replace />` | 3.2 |

```ts
// hintCookie.ts - the same two names the SDK accepts
export function hasHintCookie(clientId: string): boolean {
  const name = `auth0.${clientId}.is.authenticated=true`;
  return document.cookie.split('; ').some((c) => c === name || c === `_legacy_${name}`);
}
```

```ts
// useSilentLoginFallback.ts (core)
const [hadHint] = useState(() => hasHintCookie(clientId)); // read before the SDK can remove it

if (redirecting === undefined && !isLoading) {             // decided once
  setRedirecting(
    hadHint && !hasHintCookie(clientId) &&                 // removed only on login_required
      !isAuthenticated && !isLoginCallback(window.location.search) &&
      SILENT_LOGIN_PATHS.includes(pathname),
  );
}
// an effect then calls, once:
loginWithRedirect({ authorizationParams: { prompt: 'none' }, appState: { silent: true, from: pathname } });
```

It is a hook, not a component, so that the layout can keep the loading state until the browser
leaves. Without that, **Login** would flash before the redirect.

The failed callback of a silent attempt carries its `appState` on the error.
`LoginFailureRedirect` then navigates to `from` with no message. A successful one needs no
handling: the app is on `/`, which is where a signed-in user belongs.

**No loop.** The hint is already gone when the page comes back, so there is nothing to try.

## Decisions

| Decision | Why | Not chosen |
| --- | --- | --- |
| Hidden check first | No visible reload where the browser allows it | Redirect only: every returning load leaves the app |
| Detect `login_required` by the removed cookie | The SDK swallows the error of its start-up check | Calling `getAccessTokenSilently` again: a second request just to read the error |
| No full-page check after a timeout | It would take the visitor to an unreachable Auth0 | Redirect on any failure |
| No change to `cacheLocation` | REQ-NFR-01 | `localstorage`: survives reloads, but exposes tokens to any script |

## Error handling

| Answer to the hidden check | Hint cookie | Then |
| --- | --- | --- |
| `code` | rewritten | signed in |
| `login_required` | removed by the SDK | full-page check, once |
| `consent_required`, `interaction_required` | kept | visitor |
| none within 10 s | kept | visitor |

## Correctness properties

1. No hint cookie at load means no request to Auth0.
2. At most one hidden and one full-page check per fresh load, and never two full-page checks in
   a row.
3. No token is ever written to browser storage or a cookie.
4. A failure of an attempt the user did not start shows no message.

## Testing strategy

| Level | What |
| --- | --- |
| Unit | `hasHintCookie`; each term of the fallback condition; silent error without message; `/#/login` redirect; loading states; provider settings |
| E2E | TC-SILENT-01 to 14 (TK-61) |
| By hand | Reload, new tab, delete the Auth0 cookies, logout, with DevTools open |

## Known limits

- Checked in Chromium: TC-SILENT-01 to 09 behaviour with Auth0 stubbed, and on the real tenant
  reload, new tab, ended session, logout, storage, and a full-page check after a faked hidden
  refusal. The container image was not rebuilt; its policy sets no `frame-src`.
- With Chromium's third-party cookie blocking flag the hidden check still succeeded, so the
  blocked case has not been seen in a real browser. TK-61 runs Firefox and WebKit.
- The hint lives one day (OQ-26).
- A user whose Auth0 session ended sees one quick round trip to Auth0.
