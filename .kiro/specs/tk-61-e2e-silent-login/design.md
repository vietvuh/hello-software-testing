# Design Document

## Overview

The TK-59 stub learns the second kind of `/authorize` request. A returning user is one cookie.

## Files (`playwright/`)

| File | Change |
| --- | --- |
| `src/fixtures/auth0.stub.ts` | `onSilentAuthorize(answer)`, `silentRequests`, `holdSilent()` / `releaseSilent()`, `onTokenSuccess()` |
| `src/fixtures/ui.fixture.ts` | `returningVisitor()`: adds the hint cookie |
| `tests/e2e/public/silent-login.spec.ts` | TC-SILENT-01 to 09 |
| `tests/e2e/secured/silent-login.spec.ts` | TC-SILENT-10 to 14 |
| `tests/e2e/secured/login.spec.ts` | Move `logIn` and the storage reader to `src/ui/flows/` |
| `playwright.config.ts` | Firefox and WebKit projects limited to the silent-login files |

## The hidden request in the stub

The page in the iframe posts the answer to the app, as Auth0 does:

```ts
parent.postMessage({ type: 'authorization_response', response: { code, state } }, appOrigin);
```

A trial showed that `context.route` sees the iframe request and that the SDK accepts this
answer, for success and for `login_required`. The ID token of a stubbed success must carry the
`nonce` of the request, the stub domain as `iss` and the client ID as `aud`; the SPA SDK does
not check its signature.

## Notes

- TC-SILENT-07 waits for the app's 10 s limit; give that test a longer timeout.
- TC-SILENT-12 ends the session with `context.clearCookies({ domain })` on the Auth0 domain.
- Firefox and WebKit need `npx playwright install firefox webkit`.

## Verification

- `npm run check`, `e2e-public`, the public file with `--repeat-each=5`.
- The secured file on the real tenant in three browsers.
- Search the reports for the password and JWTs.
- With the fallback setting off in a copy of the app, TC-SILENT-10 must fail.

## Results

| Run | Result |
| --- | --- |
| All E2E, Chromium, fixed build | 80 passed |
| Public silent-login file, 5 repeats | 70 passed |
| Secured silent-login file with reports | 7 passed (with setup); no password or JWT in any report |
| Firefox, both files, fixed build behind a test proxy | 20 passed, TC-SILENT-12 failed |
| Firefox, TC-SILENT-12 without the proxy (previous build) | 3 of 3 passed |
| WebKit | Not run: needs system libraries (`sudo`) |
| App without `useRefreshTokensFallback` | TC-SILENT-10 fails, as required |

TC-SILENT-08 on `/#/login` found a TK-60 defect: the app kept its own page name in
`appState.returnTo`, which the SDK writes into the address, so a successful full-page check
ended on `/login`. TK-60 now calls the field `from`.

The TC-SILENT-12 failure in Firefox happened only behind the proxy used to serve the fixed
build: the welcome request never completed. Closed during TK-63: all 21 cases pass in Firefox
with the build served directly.
