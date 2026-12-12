# Requirements Document

## Introduction

TK-56 connects the backend to Auth0 as its OpenID Connect provider and requires a valid
bearer token on every private API. The only private route today is
`GET /backend/v0/greeting`; `/hello` and `/health` stay public.

Sources: [FT-9](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md),
[TK-56](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-9-tasks/TK-56-backend-oidc-jwt-verification.md),
the [FT-9 test design](../../../docs/test/FT-9/test-design.md), `backend/api/openapi.yaml`,
[product.md](../../steering/product.md), DEC-02, DEC-04 and [backend/design/](../../../backend/design/).

The backend is a **resource server**. It does not log users in, issue or refresh tokens, or
hold a client secret. "OIDC integration" here means that it trusts access tokens signed by
the Auth0 tenant and checks them itself.

## Glossary

| Term | Meaning |
| --- | --- |
| Public API | Answers without a token |
| Private API | Answers only with a valid access token |
| Access token | RS256 JWT issued by Auth0 for the API audience |
| JWKS | The tenant's public keys, at `https://<AUTH0_DOMAIN>/.well-known/jwks.json` |
| `kid` | Key ID in the token header: which public key signed it |

## Requirement analysis

| Source requirement | What TK-56 must do | Current state |
| --- | --- | --- |
| REQ-APP-02: `/greeting` is private | New route behind a JWT middleware | No route; `/greeting` answers 404 |
| REQ-APP-04: invalid token gives `401 ERR_ILLEGAL_TOKEN` | Verify and map every failure | `apierror.IllegalToken()` exists, unused |
| REQ-APP-05: missing token gives `401 ERR_TOKEN_REQUIRED` | Detect no header and bare `Bearer` | `apierror.TokenRequired()` exists, unused |
| REQ-APP-06, 21: Auth0, RS256, JWKS, issuer, audience, expiry | New validator in `internal/auth` | `internal/auth` holds only `doc.go`; no JWT library |
| REQ-APP-09: not-found rules | Must not change | Handled by the error handler |
| REQ-APP-24: CORS | Must not change; a 401 must stay readable | CORS middleware is global |
| Configuration | `AUTH0_DOMAIN`, `AUTH0_AUDIENCE` required | Read by `config`, not validated |

## Error codes

Every error body is `{"error-code": "...", "error-message": "..."}`.

| Status | `error-code` | `error-message` | When |
| --- | --- | --- | --- |
| 401 | `ERR_TOKEN_REQUIRED` | `Token is missing` | No `Authorization` header, an empty one, or `Bearer` with nothing after it |
| 401 | `ERR_ILLEGAL_TOKEN` | `Token is illegal` | Any other failure: other scheme, malformed, not RS256, no or unknown `kid`, bad signature, expired, not yet valid, wrong or missing issuer, audience, `exp` or `sub` |

There are only these two codes for 401. The client never learns which check failed.

## Requirements

### Requirement 1: Public and private APIs

**User Story:** As the product owner, I want only the personal APIs to need a login, so that
visitors can still use the public ones.

#### Acceptance Criteria

1. THE backend SHALL require a valid access token on `GET /backend/v0/greeting`.
2. THE backend SHALL answer `GET /backend/v0/hello` and `GET /backend/v0/health` without a
   token, and SHALL ignore any `Authorization` header sent to them.
3. THE check SHALL be attached to each private route, not to the `/backend/v0` group.
4. WHEN a client uses another method or a near-miss path of `/greeting`, THE backend SHALL
   answer as for any unknown path (`404 ERR_NOT_FOUND`, `204` for `OPTIONS`), never `401`.

### Requirement 2: Missing token

#### Acceptance Criteria

1. IF the request has no `Authorization` header or an empty one, THEN THE backend SHALL answer
   `401 ERR_TOKEN_REQUIRED`.
2. IF the header is `Bearer` with no token (with or without spaces), THEN THE backend SHALL
   answer `401 ERR_TOKEN_REQUIRED`.
3. THE backend SHALL read the token only from the `Authorization` header, never from the
   query string, a cookie or another header.

### Requirement 3: Checking the token

**User Story:** As a user, I want only real tokens of our tenant to be accepted, so that
nobody can act as me.

#### Acceptance Criteria

1. IF the scheme is not `Bearer` (letter case ignored), THEN THE backend SHALL answer
   `401 ERR_ILLEGAL_TOKEN`.
2. THE backend SHALL accept only a compact JWT whose header says `alg` `RS256` and names a
   `kid`. The algorithm is fixed by the backend, not chosen by the token.
3. THE backend SHALL verify the signature with the tenant public key of that `kid`.
4. THE backend SHALL require `iss` = `https://<AUTH0_DOMAIN>/`, `aud` containing
   `AUTH0_AUDIENCE`, `exp` in the future and `sub`; and SHALL honour `nbf` when present.
5. THE backend SHALL allow 60 seconds of clock skew on `exp` and `nbf` (DEC-29).
6. IF any check in 2 to 5 fails, THEN THE backend SHALL answer `401 ERR_ILLEGAL_TOKEN` and
   SHALL not run the handler.

### Requirement 4: The signed-in user

#### Acceptance Criteria

1. WHEN a token is valid, THE backend SHALL give the handler `Sub` and `Name` in the request
   context. `Name` is the claim `https://hello-software-testing/name`, else `Sub`.
2. Handlers SHALL not see the token or JWT claim types.
3. `GET /greeting` SHALL answer `200` with a minimal `message`. "Hello <name>" is FT-12.

### Requirement 5: Signing keys

#### Acceptance Criteria

1. THE backend SHALL start without contacting Auth0 and SHALL fetch the JWKS when the first
   token needs it.
2. THE backend SHALL cache the keys, and fetch again for an unknown `kid` or when the keys are
   older than 15 minutes.
3. THE backend SHALL try a fetch at most once a minute, so that made-up `kid` values cannot
   flood Auth0.
4. IF a fetch fails, THEN THE backend SHALL keep the cached keys and log a warning. A token
   whose key is not cached gets `401 ERR_ILLEGAL_TOKEN`.

### Requirement 6: Configuration and logging

#### Acceptance Criteria

1. IF `AUTH0_DOMAIN` or `AUTH0_AUDIENCE` is unset or blank, THEN THE backend SHALL exit with an
   error naming the variable.
2. IF `AUTH0_DOMAIN` is not a bare host name (it has a scheme, a path or a space), THEN THE
   backend SHALL exit with an error.
3. THE backend SHALL never log the token or the `Authorization` header.

### Requirement 7: Tests, documents and traceability

#### Acceptance Criteria

1. Unit tests SHALL cover TC-JWT-01 to 09 with a generated key and a fake JWKS, and SHALL
   never call the real Auth0. Test titles SHALL name the case ID.
2. `backend/design/`, `backend/README.md`, `backend/api/` and `backend/.env.example` SHALL
   match the behaviour.
3. `make ci` SHALL pass in `backend/`.
4. The case files and FT-9, TK-56 SHALL be updated after verification.

## Out of scope

- The "Hello <name>" body (FT-12), login in the frontend (FT-8, FT-13).
- Scopes, roles or permissions: a valid token is enough.
- Token revocation: an access token stays valid until `exp`.
- The Playwright tests (TK-57).

## Dependencies and order

- The secured manual check needs the Auth0 API (TK-25). Unit tests do not.
- TK-57's change to `playwright/src/fixtures/second-backend.fixture.ts` must be merged first:
  the new required settings otherwise stop TC-CORS-05 and TC-HELLO-02 to 04.

## Decided points

[DEC-29](../../../docs/requirements/decisions.md): 60 seconds of clock skew; `bearer` is
accepted in any letter case; an empty `Authorization` header counts as missing; a token
without `sub` is illegal. No open point is left.
