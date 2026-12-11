# TK-24 Create the Auth0 tenant and user pool

| Field | Value |
| --- | --- |
| Issue | [#45](https://github.com/vietvuh/hello-software-testing/issues/45) |
| Feature | [FT-3](../FT-3-auth0-application-setup.md) |
| Status | In progress |
| Requirements | REQ-APP-06, REQ-CON-03 |
| Depends on | — |
| Owner | **Viet** (Auth0 dashboard) |
| Estimate | S |

## Description

Following the [Auth0 guide](../../../references/Auth0-Getting-Started.md) §1.2 to §2.2:

1. Sign up for Auth0 on the Free plan and create a tenant (name and region: OQ-21). The
   tenant domain (e.g. `<tenant>.<region>.auth0.com`) becomes `AUTH0_DOMAIN`.
2. Use the database connection `Username-Password-Authentication` as the user pool, with
   a password policy of at least *Good*.
3. Disable sign-ups if only invited test users should log in (recommended for the demo).

## Acceptance criteria

```gherkin
Scenario: Tenant reachable
  When I open https://<AUTH0_DOMAIN>/.well-known/openid-configuration
  Then it returns the issuer https://<AUTH0_DOMAIN>/ and a jwks_uri

Scenario: User pool ready
  Then the database connection exists with the agreed password policy
  And the sign-up setting matches the decision recorded in the setup doc (TK-30)
```
