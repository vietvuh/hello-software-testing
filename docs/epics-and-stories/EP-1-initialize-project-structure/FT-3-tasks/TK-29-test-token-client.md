# TK-29 Test-only client for automated tokens

| Field | Value |
| --- | --- |
| Issue | [#50](https://github.com/vietvuh/hello-software-testing/issues/50) |
| Feature | [FT-3](../FT-3-auth0-application-setup.md) |
| Status | Draft |
| Requirements | REQ-TST-07 |
| Depends on | TK-25, TK-27, TK-28 |
| Owner | **Viet** (Auth0 dashboard, GitHub settings) |
| Estimate | S |

## Description

Playwright API tests and k6 need a real user access token without a browser. Per the
[Auth0 guide](../../../references/Auth0-Getting-Started.md) §4.2 (Resource Owner Password, **testing only**), create a separate application
`hello-software-testing tests` (type Regular Web Application) that:

- Has the **Password** grant enabled (`password-realm`, realm
  `Username-Password-Authentication`); the SPA does **not**.
- Is authorised for the API audience.
- Has its client ID and secret stored only as GitHub secrets
  (`AUTH0_TEST_CLIENT_ID`, `AUTH0_TEST_CLIENT_SECRET`) and in local `.env`.
- Default Directory set to `Username-Password-Authentication` (tenant setting) if needed.

E2E browser tests log in through Universal Login. DEC-25 (proposed) has the Playwright API
tests reuse the token from that login too (OQ-07), which would leave this client for k6.

## Acceptance criteria

```gherkin
Scenario: Token for a test user without a browser
  When I POST to https://<AUTH0_DOMAIN>/oauth/token with grant password-realm, the test
    client credentials, the test user and audience https://hello-software-testing-api
  Then I receive an RS256 access token with the API audience and the name claim

Scenario: SPA cannot use the password grant
  When the same request is sent with the SPA client_id
  Then Auth0 rejects it (grant type not allowed)
```
