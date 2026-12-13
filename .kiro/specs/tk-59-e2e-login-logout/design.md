# Design Document

## Overview

```text
public:  page ── context.route ──▶ auth0Stub (/authorize, /oauth/token)
secured: page ──▶ real Auth0 (Universal Login, filled by Auth0LoginPage)
```

## Files (`playwright/`)

| File                              | Change                                                           |
| --------------------------------- | ---------------------------------------------------------------- |
| `src/fixtures/ui.fixture.ts`      | Add `auth0Stub`, `loginPage`, `secondVisitor`                    |
| `src/fixtures/auth0.stub.ts`      | The stub of the tenant in `valid.json`                           |
| `src/ui/pages/login.page.ts`      | `goto()`, `heading`, `loginButton`, `errorAlert`, `startLogin()` |
| `src/ui/components/top-bar.ts`    | Add `logout()`                                                   |
| `tests/e2e/public/login.spec.ts`  | TC-LOGIN-01 to 08                                                |
| `tests/e2e/secured/login.spec.ts` | TC-LOGIN-09 to 11, TC-LOGOUT-01, 02                              |

## The Auth0 stub

- `/authorize`: recorded. By default the browser stays on an empty stub page. A test can set
  `onAuthorize(params) => callback parameters`; the stub then sends the browser back to the
  `redirect_uri` of the request.
- `/oauth/token`: recorded; answers with what the test set, with the CORS header. Without an
  answer the request is unexpected.
- Anything else is unexpected, is aborted, and fails the test at teardown.

## Secured tests

- `test.use` gives an empty `storageState` and turns `trace`, `video` and `screenshot` off.
- The tests run one after another (`mode: 'default'`), to spare the Auth0 rate limit.
- Tokens are read from the `/oauth/token` response. Assertions compare booleans, so a failure
  prints no value.
- TC-LOGIN-10 checks `aud` against the `audience` the app sent to `/authorize`.
- TC-LOGIN-11 reads the app origin's `localStorage`, `sessionStorage`, IndexedDB and cookies.
  Auth0's own cookies on its domain are not the app's.

## Verification

- `npm run check`; the whole `e2e-public` project, and `login.spec.ts` with `--repeat-each=5`.
- The secured file against the real tenant.
- Search the reports and results for the password and for JWTs.
- In a throwaway copy of `frontend/`, show no alert: TC-LOGIN-04 must fail.

### Results

| Check                                                                           | Result                           |
| ------------------------------------------------------------------------------- | -------------------------------- |
| `npm run check`                                                                 | Pass                             |
| `e2e-public`, also with every `AUTH0_*` value blank                             | 54 pass                          |
| `login.spec.ts` public, `--repeat-each=5`                                       | 45 pass                          |
| Secured file on the real tenant                                                 | 5 pass, after `setup`            |
| Reports and results searched for the password and JWTs, passing and failing run | None found                       |
| Broken copy of the app: no alert, tokens in `localStorage`                      | TC-LOGIN-04 and TC-LOGIN-11 fail |
