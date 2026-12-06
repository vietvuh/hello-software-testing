# TK-27 Post-login Action: add the user's name to the access token

| Field | Value |
| --- | --- |
| Issue | [#48](https://github.com/vietvuh/hello-software-testing/issues/48) |
| Feature | [FT-3](../FT-3-auth0-application-setup.md) |
| Status | Draft |
| Requirements | REQ-APP-07 |
| Depends on | TK-25 |
| Owner | Code: any developer; deploy: **Viet** (Auth0 dashboard) |
| Estimate | S |

## Description

Auth0 access tokens do not carry `name` by default (DEC-04). Write a post-login Action
that adds a namespaced claim, keep its source in the repo, and deploy it in the dashboard
(Actions → Library → Build Custom → Login flow).

Source: `docs/design/auth0/actions/add-name-claim.js`

```javascript
exports.onExecutePostLogin = async (event, api) => {
  const namespace = 'https://hello-software-testing/';
  const name = event.user.name || event.user.nickname || event.user.email;
  if (event.authorization) {
    api.accessToken.setCustomClaim(namespace + 'name', name);
  }
};
```

The backend reads `https://hello-software-testing/name`, falling back to `sub` (FT-9,
FT-12).

## Acceptance criteria

```gherkin
Scenario: Name claim present
  Given the Action is deployed in the Login flow
  When the test user "Test Student" obtains an access token for the API
  Then the token has the claim "https://hello-software-testing/name" = "Test Student"

Scenario: Fallback when name is empty
  Given a user with no name but a nickname
  Then the claim holds the nickname

Scenario: Source in repo matches deployed Action
  Then docs/design/auth0/actions/add-name-claim.js is the code deployed in Auth0
```
