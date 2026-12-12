# TK-56 Backend OIDC integration with Auth0: protect private APIs

| Field | Value |
| --- | --- |
| Issue | — (added when synced to the GitHub Project) |
| Feature | [FT-9](../FT-9-backend-jwt-verification.md) |
| Status | In progress |
| Requirements | REQ-APP-02, 04, 05, 06, 21 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-4, TK-31, TK-52; TK-25 (Auth0 API) for a manual check with a real token |
| Estimate | M |

## Description

Connect the backend to Auth0 as its OIDC provider and require a valid bearer token on every
private API. The only private route today is `GET /backend/v0/greeting`; `/hello` and
`/health` stay public. The backend only verifies access tokens: no login or token endpoint,
no client secret.

Backend task: work only in `backend/`, following [backend/design/](../../../../backend/design/).

- `internal/config`: `AUTH0_DOMAIN` and `AUTH0_AUDIENCE` become required; the error names
  the missing variable.
- `internal/auth`: a `Validator` interface with the Auth0 implementation (RS256 only, keys
  from `https://<AUTH0_DOMAIN>/.well-known/jwks.json`, `iss`, `aud`, `exp`, `nbf`, clock
  skew of 60 s, DEC-29), and the middleware that puts `User{Sub, Name}` in the request
  context. `Name` is the claim `https://hello-software-testing/name` (TK-27), else `sub`.
- Fetch the JWKS on first use, not at start-up, so the backend starts and `/health` answers
  without Auth0. Cache the keys and refresh them on an unknown `kid`.
- Missing header or bare `Bearer` → `apierror.TokenRequired()`; every other failure →
  `apierror.IllegalToken()`. Never log the token.
- `internal/handler/greeting.go`: a minimal `200` with a `message` field. "Hello <name>" is
  FT-12.
- `internal/server/routes.go`: add the middleware to the **route**, not to the `/backend/v0`
  group. Echo adds catch-all routes for group middleware, which would turn a `404` into `401`.
- JWT library: the candidate is `lestrrat-go/jwx/v3` ([tech.md](../../../../backend/design/tech.md)).
- Keep `backend/design/`, `backend/README.md`, `backend/api/` and `backend/.env.example`
  in step. The root `.env.example` has `AUTH0_AUDIENCE=https://hello-software-testing/api`,
  which differs from TK-25 (`https://hello-software-testing-api`): use the TK-25 value.

**Before merging:** the required settings stop the second backend that the Playwright tests
start (TC-CORS-05, TC-HELLO-02 to 04) unless the variables are set. Merge the fixture change
in [TK-57](TK-57-playwright-tests-jwt-verification.md) first.

Kiro spec: [requirements](../../../../.kiro/specs/tk-56-backend-oidc-jwt-verification/requirements.md), [design](../../../../.kiro/specs/tk-56-backend-oidc-jwt-verification/design.md), [tasks](../../../../.kiro/specs/tk-56-backend-oidc-jwt-verification/tasks.md).

## Acceptance criteria

The [feature acceptance criteria](../FT-9-backend-jwt-verification.md#feature-acceptance-criteria), plus:

```gherkin
Scenario: Missing Auth0 settings
  Given AUTH0_DOMAIN or AUTH0_AUDIENCE is not set
  When the backend starts
  Then it exits with an error that names the variable

Scenario: Auth0 cannot be reached
  Given the JWKS cannot be downloaded
  Then the backend starts and public routes answer
  And a request with a token and no cached key gets 401 ERR_ILLEGAL_TOKEN

Scenario: Not-found rules are unchanged
  When a client sends POST /backend/v0/greeting without a token
  Then the response is 404 with error-code ERR_NOT_FOUND

Scenario: Quality gate
  When I run "make ci" in backend/
  Then unit tests, lint and build pass
```

## Test cases

Unit tests are part of this task ([test design](../../../test/FT-9/test-design.md)):

- [TC-JWT-01](../../../test/FT-9/unit-tests/TC-JWT-01-TK-56-expiry.md) An expired token is rejected
- [TC-JWT-02](../../../test/FT-9/unit-tests/TC-JWT-02-TK-56-clock-skew.md) Clock skew at the edges of exp and nbf
- [TC-JWT-03](../../../test/FT-9/unit-tests/TC-JWT-03-TK-56-issuer.md) Only our tenant is an accepted issuer
- [TC-JWT-04](../../../test/FT-9/unit-tests/TC-JWT-04-TK-56-audience.md) The audience must contain our API
- [TC-JWT-05](../../../test/FT-9/unit-tests/TC-JWT-05-TK-56-user-claims.md) The handler receives sub and name
- [TC-JWT-06](../../../test/FT-9/unit-tests/TC-JWT-06-TK-56-jwks-cache.md) Signing keys are cached and refreshed on an unknown kid
- [TC-JWT-07](../../../test/FT-9/unit-tests/TC-JWT-07-TK-56-jwks-unavailable.md) An Auth0 outage does not let a bad token in
- [TC-JWT-08](../../../test/FT-9/unit-tests/TC-JWT-08-TK-56-missing-config.md) Start-up fails without the Auth0 settings
- [TC-JWT-09](../../../test/FT-9/unit-tests/TC-JWT-09-TK-56-token-not-logged.md) Tokens are never written to the log

Functional cases, automated by [TK-57](TK-57-playwright-tests-jwt-verification.md):

- [TC-GREET-01](../../../test/FT-9/test-cases/TC-GREET-01-TK-56-valid-token.md) A valid Auth0 access token is accepted
- [TC-GREET-02](../../../test/FT-9/test-cases/TC-GREET-02-TK-56-missing-header.md) A request without a token is rejected
- [TC-GREET-03](../../../test/FT-9/test-cases/TC-GREET-03-TK-56-empty-bearer.md) An empty bearer counts as a missing token
- [TC-GREET-04](../../../test/FT-9/test-cases/TC-GREET-04-TK-56-token-outside-header.md) A token outside the Authorization header is ignored
- [TC-GREET-05](../../../test/FT-9/test-cases/TC-GREET-05-TK-56-wrong-scheme.md) A scheme other than Bearer is rejected
- [TC-GREET-06](../../../test/FT-9/test-cases/TC-GREET-06-TK-56-malformed-token.md) A malformed token is rejected
- [TC-GREET-07](../../../test/FT-9/test-cases/TC-GREET-07-TK-56-foreign-key.md) A JWT signed by another key is rejected
- [TC-GREET-08](../../../test/FT-9/test-cases/TC-GREET-08-TK-56-algorithm-attacks.md) Unsigned and HMAC tokens are rejected
- [TC-GREET-09](../../../test/FT-9/test-cases/TC-GREET-09-TK-56-tampered-token.md) A changed real token is rejected
- [TC-GREET-10](../../../test/FT-9/test-cases/TC-GREET-10-TK-56-id-token-audience.md) An ID token is not accepted as an access token
- [TC-GREET-11](../../../test/FT-9/test-cases/TC-GREET-11-TK-56-cors.md) The frontend origin can call the private endpoint and read a 401
- [TC-GREET-12](../../../test/FT-9/test-cases/TC-GREET-12-TK-56-methods.md) Other methods on /greeting are not found, with or without a token
- [TC-GREET-13](../../../test/FT-9/test-cases/TC-GREET-13-TK-56-near-miss-path.md) Near misses of /greeting are not found

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked
