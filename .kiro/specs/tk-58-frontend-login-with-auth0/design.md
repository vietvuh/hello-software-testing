# Design Document

## Overview

`@auth0/auth0-react` does the protocol. The app configures it, shows its state and handles the
one thing it leaves open: a failed callback.

```text
TopBar "Login" ─▶ /#/login "Login" ─▶ loginWithRedirect ─▶ Auth0 /authorize
                                                              │
        ┌──────────── /?code&state or /?error&state ◀─────────┘
        ▼
  Auth0Provider ─ ok ────▶ tokens in memory ─▶ "/" with Logout
                └ error ─▶ LoginFailureRedirect ─▶ /#/login with the message

Logout ─▶ /v2/logout ─▶ redirectUri
```

## Components (`frontend/`)

| File | Change |
| --- | --- |
| `src/auth/AuthProvider.tsx` | `Auth0Provider` from `config.idp.auth0`, `cacheLocation="memory"`, `useRefreshTokens` |
| `src/auth/loginFailure.ts` | The message, the router state and the callback check |
| `src/auth/LoginFailureRedirect.tsx` | Removes the callback parameters and navigates to `/login` |
| `src/app/providers.tsx` | `AuthProvider` between the theme and the query client |
| `src/layouts/AppLayout/AppLayout.tsx` | Renders `LoginFailureRedirect` (it needs the router) |
| `src/layouts/AppLayout/TopBar.tsx` | Login, Logout or neither |
| `src/pages/LoginPage.tsx` | Button, alert, loading state |
| `src/test/authStub.tsx` | Fills the SDK's `Auth0Context` in tests |

## Decisions

- **Where the error is handled.** The SDK removes `code` and `state` only on success. On
  failure it sets `error` and leaves the address, so the app redirects only when both `error`
  and callback parameters are present. Other SDK errors do not move the user.
- **Message passed as router state.** Opening the login page from the top bar shows no old
  message.
- **Login stays a link to `/#/login`.** The redirect to Auth0 starts from the login page, as
  product.md says.
- **Install script blocked.** `browser-tabs-lock`, a dependency of the SDK, has a `postinstall`
  that only prints a message. pnpm fails on an unlisted script, so `pnpm-workspace.yaml` sets
  `allowBuilds` to `false` for it.

## Known limits

- A reload signs the user out in the app until FT-13.
- The SDK needs `https` or `localhost`; on plain `http` on another host the app does not
  render.
- Renewing the access token is configured but not exercised until an API call uses it (FT-12).

## Verification

| Check | Result |
| --- | --- |
| Lint, format, type check, build, pins | Pass |
| Unit tests | 124 pass |
| `e2e-public` | 45 pass |
| Chromium against `pnpm preview`, Auth0 stubbed: success, cancel, forged state, refused code, logout | As specified |
| Chromium against the real tenant: login, storage, refresh token issued, logout | As specified |
| Container image with the nginx security headers | **Not run** |
