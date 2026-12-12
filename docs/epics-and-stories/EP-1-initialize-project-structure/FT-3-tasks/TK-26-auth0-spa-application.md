# TK-26 Create the Single Page Application

| Field | Value |
| --- | --- |
| Issue | [#47](https://github.com/vietvuh/hello-software-testing/issues/47) |
| Feature | [FT-3](../FT-3-auth0-application-setup.md) |
| Status | In progress |
| Requirements | REQ-APP-15, REQ-APP-20, REQ-APP-23, REQ-NFR-01 |
| Depends on | TK-24, TK-25 |
| Owner | **Viet** (Auth0 dashboard) |
| Estimate | S |

## Description

Per the [Auth0 guide](../../../references/Auth0-Getting-Started.md) §3.2, create an application of type **Single Page Application** (public client,
no secret is used):

| Setting | Value | Why |
| --- | --- | --- |
| Allowed Callback URLs | `http://localhost:5173/` | Return from login (FT-8) |
| Allowed Logout URLs | `http://localhost:5173/` | Return from logout |
| Allowed Web Origins | `http://localhost:5173` | Required for silent login and token renewal from the browser (FT-13) |
| Allowed Origins (CORS) | `http://localhost:5173` | Browser calls to Auth0 |
| Grant types | Authorization Code, Refresh Token (Implicit and Password **off**) | Auth Code + PKCE only |
| Refresh Token Rotation | On, with reuse detection; inactivity and absolute lifetimes set (e.g. 1 day / 7 days) | Safe refresh tokens in the browser |
| Connections | `Username-Password-Authentication` only | Our user pool |

The Client ID becomes `idp.auth0.clientId` in `config.json` (public value).

## Acceptance criteria

```gherkin
Scenario: Login redirects back to the app
  Given a browser request to https://<AUTH0_DOMAIN>/authorize with this client_id,
    response_type=code, a PKCE S256 code_challenge, the API audience and
    redirect_uri http://localhost:5173/
  When a test user signs in
  Then Auth0 redirects to http://localhost:5173/ with a code and the same state

Scenario: Unregistered callback is rejected
  Given the same request with redirect_uri http://evil.example/
  Then Auth0 shows a callback mismatch error and does not redirect

Scenario: Code exchange without a secret
  When the code and code_verifier are posted to /oauth/token with only the client_id
  Then Auth0 returns an ID token, an access token and a refresh token

Scenario: Silent check is allowed
  Given a valid Auth0 session in the browser
  When /authorize is called with prompt=none from http://localhost:5173
  Then Auth0 returns a code without showing a page
```
