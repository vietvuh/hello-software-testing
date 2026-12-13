# Design Document

## Overview

A signed-in user without a tenant is what TK-61 already built: the hint cookie and an Auth0
stub that answers the silent login. TK-63 adds a `/greeting` stub on top.

## Files (`playwright/`)

| File | Change |
| --- | --- |
| `src/fixtures/ui.fixture.ts` | `greetingStub` (the same route stub as `helloStub`, CORS headers included, preflight answered); `signedIn()`: hint cookie, silent answer, token success |
| `src/ui/components/top-bar.ts` | `profile()` |
| `tests/e2e/public/signed-in-landing.spec.ts` | TC-LAND-08 to 15 |
| `tests/e2e/secured/signed-in-landing.spec.ts` | TC-LAND-16 to 18, using `ui/flows/log-in.ts` |
| `tests/e2e/public/silent-login.spec.ts` | Stub `/greeting` |
| `src/ui/pages/auth0-login.page.ts` | Type the user name with `evaluate` too, so it stays out of reports |

## Notes

- A request with `Authorization` is preflighted. The stub must answer `OPTIONS` with
  `Access-Control-Allow-Headers: Authorization`, or check first that routing the request
  makes the preflight unnecessary.
- The stub records headers: TC-LAND-08 compares `authorization` with the stub access token.
- Expected name: decode the token from the `/oauth/token` response; `full-name`, else `sub`.
  Compare as a boolean, so a failure does not print it.
- TC-LAND-12: `context.cookies()` is empty after the sign-out.

## Verification

- `npm run check`, all E2E projects, the public file with `--repeat-each=5`.
- Two broken copies of the app: no `Authorization` header; `401` ignored.
- Search the reports for the password, JWTs and the name.

## Results

| Run | Result |
| --- | --- |
| All E2E, Chromium | 95 passed |
| Public signed-in file, 5 repeats | 60 passed |
| Silent-login files, Firefox | 21 passed |
| All secured E2E after the login page change, reports searched | 15 passed; no password, user name or JWT |
| App without the `Authorization` header | TC-LAND-08 and 16 fail, as required |
| App that ignores a `401` | TC-LAND-12 fails, TC-LAND-08 passes |

The search found the user name in the HTML report: `Auth0LoginPage` typed it with `fill`, as it
had since the first secured tests. Reports made before this change still hold it.
