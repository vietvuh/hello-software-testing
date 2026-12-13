# FT-9 Backend JWT verification with Auth0

| Field | Value |
| --- | --- |
| Issue | [#17](https://github.com/vietvuh/hello-software-testing/issues/17) |
| Epic | EP-4 |
| Status | Done |
| Requirements | REQ-APP-02, 04, 05, 06, 21 ([docs/requirements](../../requirements/README.md)) |
| Area | backend, security |
| Design reference | [Auth0 Getting Started](../../references/Auth0-Getting-Started.md) §5.5, §6.3 |

## Description

An Echo middleware verifies the Auth0 access token on every private API call and returns the
exact 401 responses when the token is missing or invalid. Auth0 issues the tokens; the
backend never issues or exchanges tokens itself.

## Scope

1. Middleware reads `Authorization: Bearer <token>`.
2. Verifies the JWT against Auth0: RS256 signature with keys from
   `https://<AUTH0_DOMAIN>/.well-known/jwks.json` (cached, refreshed on unknown `kid`),
   `iss` = `https://<AUTH0_DOMAIN>/`, `aud` contains `AUTH0_AUDIENCE`, `exp`/`nbf` with a
   small clock-skew allowance.
3. Missing header or empty bearer → `401 {"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"}`.
4. Any other failure (malformed, wrong scheme, bad signature, expired, wrong issuer or
   audience, unknown key) → `401 {"error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal"}`.
5. Valid token: the request continues with the verified claims (`sub`, name claim) in the
   request context for handlers.
6. Applied to `GET /backend/v0/greeting`; public routes (`/hello`, `/health`) stay open.
7. Configuration: `AUTH0_DOMAIN`, `AUTH0_AUDIENCE`; startup fails clearly if missing.

Out of scope: the `/greeting` success body ("Hello <name>"), which comes with the later
personal greeting feature (FT-12). Until then the handler can return a minimal 200.

## Feature acceptance criteria

```gherkin
Scenario: Missing token
  When a client calls GET /backend/v0/greeting without an Authorization header
  Then the response is 401 with error-code ERR_TOKEN_REQUIRED

Scenario: Empty bearer
  When a client sends "Authorization: Bearer "
  Then the response is 401 with error-code ERR_TOKEN_REQUIRED

Scenario Outline: Illegal token
  When a client calls GET /backend/v0/greeting with <token>
  Then the response is 401 with error-code ERR_ILLEGAL_TOKEN

  Examples:
    | token                                   |
    | a malformed string                      |
    | a "Basic" scheme instead of "Bearer"    |
    | a JWT signed by another key             |
    | an expired Auth0 token                  |
    | an Auth0 token for another audience     |
    | a token from another issuer             |

Scenario: Valid Auth0 token
  Given a test user's access token issued by our Auth0 tenant for our API
  When a client calls GET /backend/v0/greeting with it
  Then the request is not rejected (status is not 401)
  And the handler can read the user's sub and name claims

Scenario: Public APIs need no token
  When a client calls GET /backend/v0/hello without a token
  Then the response is 200
```

## Tasks

A technical feature, so it breaks down directly into tasks.

| Task | Title | Depends on | Estimate | Status | Issue |
| --- | --- | --- | --- | --- | --- |
| [TK-56](FT-9-tasks/TK-56-backend-oidc-jwt-verification.md) | Backend OIDC integration with Auth0: protect private APIs | TK-4, TK-31, TK-52 | M | Done | [#86](https://github.com/vietvuh/hello-software-testing/issues/86) |
| [TK-57](FT-9-tasks/TK-57-playwright-tests-jwt-verification.md) | Playwright end-to-end tests for JWT verification | TK-56 | M | Done | [#87](https://github.com/vietvuh/hello-software-testing/issues/87) |

## Test focus

- [Test design](../../test/FT-9/test-design.md), [functional cases](../../test/FT-9/test-cases/)
  (TC-GREET, automated by TK-57) and [unit cases](../../test/FT-9/unit-tests/) (TC-JWT, part
  of TK-56).

## Dependencies

- FT-1 (backend layout, OpenAPI), FT-3 (Auth0 API and audience).

## Open questions

- None. OQ-23 and OQ-24 are answered by DEC-29.
