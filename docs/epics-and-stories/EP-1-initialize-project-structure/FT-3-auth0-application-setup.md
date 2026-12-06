# FT-3 Auth0 application setup

| Field | Value |
| --- | --- |
| Epic | EP-1 |
| Status | Draft |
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
   logout URL and web origin `http://localhost:3000` (plus any deployed URL later).
   Grant types: Authorization Code (PKCE) and Refresh Token, with refresh token rotation.
2. Auth0 **API** with an identifier used as the token `audience`, signing RS256, so access
   tokens are JWTs the backend can validate via the tenant JWKS.
3. **Post-login Action** adding the user's name to the access token as a namespaced claim
   (e.g. `https://hello-software-testing/name`) for `/greeting`.
4. A **test user** in the user pool (reference §2.4), and later a test-only client, for
   automated tests. Credentials are stored only in GitHub Actions secrets.
5. Project-specific settings recorded on top of the reference guide (callback URLs,
   API identifier, Action), so anyone can recreate the tenant. Public values go into
   `frontend/config/config.json` and backend `AUTH0_DOMAIN` / `AUTH0_AUDIENCE`.

Out of scope: the login UI and flow in the app (later epic).

## Feature acceptance criteria

```gherkin
Scenario: Login redirects back to the app
  Given the Auth0 application is configured with callback http://localhost:3000
  When a user starts login from the app and signs in on Auth0
  Then Auth0 redirects back to http://localhost:3000/ with an authorization code

Scenario: Unregistered callback is rejected
  Given a login request with a callback URL not in the allowed list
  Then Auth0 refuses the request and does not redirect there

Scenario: Access token is a JWT for our API
  Given a user logs in requesting the configured audience
  Then the access token is an RS256 JWT with iss https://<tenant domain>/, the API audience
    and the name claim
```

## Candidate stories

- Create Auth0 SPA application and API.
- Add post-login Action for the name claim.
- Create test user and store credentials as GitHub secrets.
- Write the Auth0 setup guide.

## Test focus

- Security: callback allow-list, token audience and issuer, no secrets in the repo.

## Dependencies

- Needs an Auth0 tenant owned by the PO.

## Open questions

- Auth0 tenant name and region (affects the domain).
