# Test design: FT-8 Frontend login with Auth0

| Field | Value |
| --- | --- |
| Feature | [FT-8](../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) |
| Tasks under test | [TK-58](../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md) login and logout |
| Requirements | REQ-APP-15, REQ-APP-19, REQ-NFR-01 |
| Level | End-to-end (through the browser), tag `@e2e` |
| Test cases | [test-cases/](test-cases/) |

## Table of contents

- [Scope](#scope)
- [Test basis](#test-basis)
- [Test environment](#test-environment)
  - [Public cases](#public-cases)
  - [Secured cases](#secured-cases)
- [Techniques](#techniques)
  - [State transitions](#state-transitions)
  - [Callback partitions](#callback-partitions)
  - [Security checks](#security-checks)
- [Coverage](#coverage)
- [Not covered](#not-covered)
- [Risks](#risks)
- [Open questions](#open-questions)

## Scope

In (TK-58):

- Starting from the landing page: the login page, the redirect to Auth0 and the return.
- Login errors: cancel, Auth0 error, forged callback, failed code exchange.
- Tokens kept out of browser storage.
- Logout.

Out of scope:

- The greeting and the Profile link for signed-in users ([FT-12](../../epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md)).
- Staying signed in after a reload ([FT-13](../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md)).
- Token verification by the backend: [FT-9](../FT-9/test-design.md).
- Auth0's own pages and rules (wrong password, lockout, MFA): not our code.

## Test basis

- [FT-8](../../epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md)
  and TK-58 Acceptance Criteria.
- [product.md](../../../.kiro/steering/product.md): "Pages" and token rules.
- [design.md](../../../.kiro/steering/design.md): authentication flow.
- [DEC-02, DEC-08, DEC-32, DEC-33](../../requirements/decisions.md).
- OAuth 2.0 Authorization Code flow with PKCE (RFC 6749, RFC 7636).

## Test environment

The frontend runs on `http://localhost:5173`. There are two groups of cases.

### Public cases

TC-LOGIN-01 to 08 need no Auth0 tenant and no credentials.

- `/config.json` is stubbed with the valid config of the
  [FT-2 test design](../FT-2/test-design.md#test-environment) (`test-tenant.example.auth0.com`).
- `GET /backend/v0/hello` is stubbed as in [FT-4](../FT-4/test-design.md#test-environment).
- Every request to the Auth0 domain is stubbed and recorded. The `/authorize` stub sends the
  browser back to `http://localhost:5173/` with the parameters of the case, using the `state`
  of the request unless the case says otherwise. `/oauth/token` answers as the case says, with
  `Access-Control-Allow-Origin: http://localhost:5173`. A request the case does not expect
  fails the test.

### Secured cases

TC-LOGIN-09 to 11 and TC-LOGOUT-01, 02 log in through the app on the real tenant.

- The frontend uses its real `config.json`; the backend is running.
- Auth0: SPA application with callback, logout and web origin `http://localhost:5173`, refresh
  token rotation on (TK-26); API with **Allow Offline Access** on, or no refresh token is
  issued (TK-25).
- The test user of TK-28, given in `AUTH0_TEST_USERNAME` and `AUTH0_TEST_PASSWORD`, with no MFA.
- Each case starts in a new browser and logs in itself. It does not reuse the session of the
  `setup` project.
- No trace, video or screenshot: they would record the password and the tokens.

## Techniques

### State transitions

```text
          +--------------- Logout ----------------+
          v                                       |
      VISITOR --click Login--> AT AUTH0 --code + state ok--> SIGNED IN
          ^                       |
          |                       | cancel, error, bad state, exchange fails
          +---- LOGIN ERROR <-----+
                    |
                    +--click Login--> AT AUTH0
```

| Transition | Case |
| --- | --- |
| Visitor → login page | TC-LOGIN-01 |
| Visitor → at Auth0 | TC-LOGIN-02, 03 |
| At Auth0 → signed in | TC-LOGIN-09, 10 |
| At Auth0 → login error | TC-LOGIN-04, 05, 06, 07 |
| Login error → at Auth0 | TC-LOGIN-08 |
| Signed in → visitor | TC-LOGOUT-01, 02 |

### Callback partitions

| Callback | `state` | Code exchange | Expected | Case |
| --- | --- | --- | --- | --- |
| `code` | matches | succeeds | signed in | TC-LOGIN-09 |
| `code` | matches | refused | error | TC-LOGIN-07 |
| `code` | no login started | not attempted | error | TC-LOGIN-06 |
| `code` | differs | not attempted | error | TC-LOGIN-06 |
| `error=access_denied` | matches | not attempted | error | TC-LOGIN-04 |
| `error=server_error` | matches | not attempted | error | TC-LOGIN-05 |

### Security checks

| Risk | Check | Case |
| --- | --- | --- |
| Stolen code used by another client | PKCE S256, verifier matches challenge | TC-LOGIN-02, 10 |
| Forged callback (CSRF) | `state` | TC-LOGIN-06 |
| Replayed or predictable values | new `state`, `nonce`, challenge | TC-LOGIN-03 |
| Secret in a public client | no `client_secret` | TC-LOGIN-02, 10 |
| Token theft from storage | nothing stored | TC-LOGIN-11 |
| Injection through the error text | description never rendered | TC-LOGIN-05 |
| Session left open | Auth0 asks again after logout | TC-LOGOUT-02 |

## Coverage

| Source | Acceptance criterion | Test cases |
| --- | --- | --- |
| TK-58 | "Visitor starts from the landing page" | TC-LOGIN-01 |
| FT-8, TK-58 | "Redirect to Auth0" | TC-LOGIN-02, 03 |
| FT-8, TK-58 | "Successful login" | TC-LOGIN-09, 10 |
| FT-8, TK-58 | "Tokens are not persisted in the browser" | TC-LOGIN-11 |
| FT-8, TK-58 | "State mismatch is rejected" | TC-LOGIN-06 |
| FT-8, TK-58 | "User cancels on Auth0" | TC-LOGIN-04 |
| TK-58 | "Auth0 reports an error" | TC-LOGIN-05 |
| TK-58 | "Code exchange fails" | TC-LOGIN-07 |
| TK-58 | "Try again after an error" | TC-LOGIN-08 |
| FT-8, TK-58 | "Logout" | TC-LOGOUT-01, 02 |

## Not covered

| Item | Why | Where it gets covered |
| --- | --- | --- |
| Renewing the access token with the refresh token (FT-8 scope 4) | Nothing on screen uses the access token until the greeting | TK-58 unit test of the provider settings; an E2E case with FT-12 |
| The access token sent to the API | No signed-in API call yet | FT-12 |
| Firefox and WebKit | The project runs Chromium | FT-13, where cookie behaviour differs |

## Risks

- With tokens in memory the Auth0 SDK calls `/oauth/token` from a web worker. Checked in
  TK-58 on Chromium: `context.route` sees and can stub that request, so TK-59 should stub at
  the context, not the page.
- The secured cases depend on Auth0 Universal Login markup and rate limits.

## Open questions

| Question | Effect on the cases |
| --- | --- |
| [OQ-25](../../requirements/decisions.md): FT-8 names `/oidc/logout`; the SDK's `logout()` uses `/v2/logout`. Which one? | TC-LOGOUT-01 accepts either until answered. |
| The error message and the place of Logout before FT-12 are proposed (DEC-32, DEC-33). | If the PO changes them, update TC-LOGIN-04 to 07 and TC-LOGOUT-01, 02. |
| What should `/#/login` show to a user who is already signed in? No link leads there. | Not tested. |
