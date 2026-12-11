# FT-3 Auth0 application setup

| Field | Value |
| --- | --- |
| Issue | [#11](https://github.com/vietvuh/hello-software-testing/issues/11) |
| Epic | EP-1 |
| Status | In progress |
| Requirements | REQ-APP-06 (setup), 07, 20; REQ-NFR-02; REQ-CON-03 ([docs/requirements](../../requirements/README.md)) |
| Area | platform, security |
| Design reference | [Auth0 Getting Started](../../references/Auth0-Getting-Started.md) |

## Description

Configure an Auth0 tenant as the IdP: its user pool holds the users, Auth0 authenticates
them and issues the tokens, and redirects back to the example app. The backend only
verifies the Auth0 JWT access tokens it receives.

**Design reference:** [docs/references/Auth0-Getting-Started.md](../../references/Auth0-Getting-Started.md)
covers the Free plan, creating the tenant and database connection (user pool), test users,
registering the API and application, the token endpoints, the Authorization Code + PKCE
flow, and Go + Echo token validation.

## Scope

0. Auth0 **tenant and database connection** (the user pool), reference §2.1 to §2.2.
1. Auth0 **Single Page Application** (public client, no secret): allowed callback URL,
   logout URL and web origin `http://localhost:5173` (plus any deployed URL later).
   Grant types: Authorization Code (PKCE) and Refresh Token, with refresh token rotation.
2. Auth0 **API** with an identifier used as the token `audience`, signing RS256, so access
   tokens are JWTs the backend can validate via the tenant JWKS.
3. **Post-login Action** adding the user's name to the access token as a namespaced claim
   (e.g. `https://hello-software-testing/name`) for `/greeting`.
4. A **test user** in the user pool (reference §2.4), and later a test-only client, for
   automated tests. Credentials are stored only in GitHub Actions secrets.
5. Project-specific settings recorded on top of the reference guide (callback URLs,
   API identifier, Action), so anyone can recreate the tenant. Public values go into
   `frontend/public/config.json` and backend `AUTH0_DOMAIN` / `AUTH0_AUDIENCE`.

Out of scope: the login UI and flow in the app (later epic).

## Feature acceptance criteria

```gherkin
Scenario: Login redirects back to the app
  Given the Auth0 application is configured with callback http://localhost:5173
  When a user starts login from the app and signs in on Auth0
  Then Auth0 redirects back to http://localhost:5173/ with an authorization code

Scenario: Unregistered callback is rejected
  Given a login request with a callback URL not in the allowed list
  Then Auth0 refuses the request and does not redirect there

Scenario: Access token is a JWT for our API
  Given a user logs in requesting the configured audience
  Then the access token is an RS256 JWT with iss https://<tenant domain>/, the API audience
    and the name claim
```

## Tasks

Configuration feature, so it breaks down directly into tasks. Tasks marked **Viet** need the
Auth0 dashboard or GitHub settings, which only the tenant and repo owner can change.

| ID | Task | Owner | Depends on | Estimate | Status | Issue |
| --- | --- | --- | --- | --- | --- | --- |
| [TK-24](FT-3-tasks/TK-24-auth0-tenant-and-user-pool.md) | Create the Auth0 tenant and user pool | Viet | — | S | In progress | [#45](https://github.com/vietvuh/hello-software-testing/issues/45) |
| [TK-25](FT-3-tasks/TK-25-auth0-api.md) | Register the backend API (audience) | Viet | TK-24 | S | Draft | [#46](https://github.com/vietvuh/hello-software-testing/issues/46) |
| [TK-26](FT-3-tasks/TK-26-auth0-spa-application.md) | Create the Single Page Application | Viet | TK-24, TK-25 | S | In progress | [#47](https://github.com/vietvuh/hello-software-testing/issues/47) |
| [TK-27](FT-3-tasks/TK-27-name-claim-action.md) | Post-login Action: name claim in the access token | Dev writes, Viet deploys | TK-25 | S | Draft | [#48](https://github.com/vietvuh/hello-software-testing/issues/48) |
| [TK-28](FT-3-tasks/TK-28-test-users.md) | Create test users and store their credentials | Viet | TK-24 | S | Draft | [#49](https://github.com/vietvuh/hello-software-testing/issues/49) |
| [TK-29](FT-3-tasks/TK-29-test-token-client.md) | Test-only client for automated tokens | Viet | TK-25, TK-27, TK-28 | S | Draft | [#50](https://github.com/vietvuh/hello-software-testing/issues/50) |
| [TK-30](FT-3-tasks/TK-30-auth0-setup-doc.md) | Record the project's Auth0 settings | Dev | TK-24 to TK-29 | S | Draft | [#51](https://github.com/vietvuh/hello-software-testing/issues/51) |

Suggested order: TK-24 → TK-25 → TK-26, TK-27, TK-28 → TK-29 → TK-30.

## Test focus

- Security: callback allow-list, token audience and issuer, no secrets in the repo.

## Dependencies

- Needs an Auth0 tenant owned by the PO.

## Open questions

- OQ-21: Auth0 tenant name and region (affects the domain).
