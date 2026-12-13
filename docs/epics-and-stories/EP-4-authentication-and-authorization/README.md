# EP-4 Authentication and authorization

| Field | Value |
| --- | --- |
| Issue | [#7](https://github.com/vietvuh/hello-software-testing/issues/7) |
| Status | In progress |
| Requirements | REQ-APP-02, 04, 05, 06, 15, 19, 21, 23; REQ-NFR-01 ([docs/requirements](../../requirements/README.md)) |
| Owner | Viet (PO) |

## Goal

Users sign in through Auth0 and the backend trusts only valid Auth0 tokens. Auth0 holds the
user pool and issues the tokens; the frontend obtains them with the Authorization Code flow
(PKCE) and the backend verifies them.

## Scope

- In: frontend login with Auth0 (redirect, callback, tokens in memory, logout); backend
  JWT verification with Auth0 (JWKS, issuer, audience, expiry) protecting private APIs with
  the exact 401 responses.
- Out: what signed-in users see (personal greeting on the landing page, Profile page,
  signed-in top bar): EP-2 FT-12; the Profile page: EP-5. Auth0 tenant setup is FT-3.

## Features

| ID | Feature | Status | Issue |
| --- | --- | --- | --- |
| [FT-8](FT-8-frontend-login-with-auth0.md) | Frontend login with Auth0 (Authorization Code + PKCE) | In progress | [#16](https://github.com/vietvuh/hello-software-testing/issues/16) |
| [FT-9](FT-9-backend-jwt-verification.md) | Backend JWT verification with Auth0 | In progress | [#17](https://github.com/vietvuh/hello-software-testing/issues/17) |
| [FT-13](FT-13-silent-login.md) | Silent login with an existing Auth0 session | In progress | [#21](https://github.com/vietvuh/hello-software-testing/issues/21) |

## Risks and non-functional needs

- Security is the main risk: accept only tokens signed by our Auth0 tenant, for our API
  audience, not expired. Tokens never stored outside memory.
- Auth0 availability: cached JWKS keeps verification working through short outages.

## Test strategy

- Unit (backend): token cases with locally generated keys and a stub JWKS: valid, missing,
  empty bearer, wrong scheme, malformed, bad signature, expired (boundary), wrong issuer,
  wrong audience, unknown `kid`.
- API (Playwright `@api`): 401 contracts on `/greeting`; valid-token case with a test-user
  token.
- E2E (Playwright `@e2e`): login through Auth0 with a test user, return to `/`, logout.
- Security: no tokens in `localStorage`, `sessionStorage` or readable cookies.
- Design reference: [Auth0 Getting Started](../../references/Auth0-Getting-Started.md) §5, §6.3.
