# TK-30 Record the project's Auth0 settings

| Field | Value |
| --- | --- |
| Issue | [#51](https://github.com/vietvuh/hello-software-testing/issues/51) |
| Feature | [FT-3](../FT-3-auth0-application-setup.md) |
| Status | Draft |
| Requirements | REQ-APP-20, REQ-NFR-02 |
| Depends on | TK-24 to TK-29 |
| Estimate | S |

## Description

Write `docs/design/auth0-setup.md`: the project-specific settings on top of the [Auth0 guide](../../../references/Auth0-Getting-Started.md), so
anyone can recreate the tenant.

- Every setting from TK-24 to TK-29 (non-secret values only), and screenshots or steps
  where helpful.
- Mapping to the apps: `AUTH0_DOMAIN`, `AUTH0_AUDIENCE` (backend `.env`), `idp.auth0.*`
  (`frontend/public/config.json`), test secrets (GitHub and `.env`).
- A short verification checklist (the curl and browser checks from TK-25 to TK-29).
- Future items: production URLs, custom domain for silent login (OQ-13).

Update `frontend/public/config.json` defaults and `backend/.env.example` placeholders to
point at this doc.

## Acceptance criteria

```gherkin
Scenario: Tenant can be recreated
  Given an empty Auth0 tenant
  When a developer follows docs/design/auth0-setup.md
  Then the verification checklist passes

Scenario: No secrets
  Then the doc contains no client secrets, passwords or tokens
```
