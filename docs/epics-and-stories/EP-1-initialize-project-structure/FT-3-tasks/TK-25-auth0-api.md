# TK-25 Register the backend API (audience)

| Field | Value |
| --- | --- |
| Issue | [#46](https://github.com/vietvuh/hello-software-testing/issues/46) |
| Feature | [FT-3](../FT-3-auth0-application-setup.md) |
| Status | Draft |
| Requirements | REQ-APP-06, REQ-APP-21 |
| Depends on | TK-24 |
| Owner | **Viet** (Auth0 dashboard) |
| Estimate | S |

## Description

Per the [Auth0 guide](../../../references/Auth0-Getting-Started.md) §3.1, create an API (resource server):

- Name `hello-software-testing API`; identifier `https://hello-software-testing-api`
  (the `audience`; it is a name, not a URL that must resolve).
- Signing algorithm **RS256** (the backend verifies with the tenant JWKS).
- Access token lifetime short (e.g. 15 minutes for the demo).
- **Allow Offline Access** on, so the SPA can get refresh tokens (FT-8, FT-13).
- No custom scopes needed for now (`/greeting` only requires a valid token).

Identifier becomes backend `AUTH0_AUDIENCE` and `idp.auth0.audience` in `config.json`.

## Acceptance criteria

```gherkin
Scenario: Access token is a JWT for our API
  Given a test user obtains a token with audience https://hello-software-testing-api
  When I decode the access token
  Then its header alg is RS256
  And its aud contains https://hello-software-testing-api
  And its iss is https://<AUTH0_DOMAIN>/

Scenario: Without audience the token is not for our API
  Given a login without the audience parameter
  Then the access token is not accepted by the backend (verified later in FT-9)
```
