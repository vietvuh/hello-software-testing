# TK-28 Create test users and store their credentials

| Field | Value |
| --- | --- |
| Issue | [#49](https://github.com/vietvuh/hello-software-testing/issues/49) |
| Feature | [FT-3](../FT-3-auth0-application-setup.md) |
| Status | Draft |
| Requirements | REQ-TST-07, REQ-NFR-02 |
| Depends on | TK-24 |
| Owner | **Viet** (Auth0 dashboard, GitHub settings) |
| Estimate | S |

## Description

Per the [Auth0 guide](../../../references/Auth0-Getting-Started.md) §2.4, create users in the user pool for manual and automated tests:

| User | Name | Email | Use |
| --- | --- | --- | --- |
| Test student | Test Student | `test.student@example.com` | E2E happy path, greeting, profile |
| Test no-name | (empty) | `test.noname@example.com` | Fallback cases (name claim, profile) |

Mark emails as verified. Store passwords only in:

- GitHub Actions secrets: `AUTH0_TEST_USERNAME`, `AUTH0_TEST_PASSWORD` (and the no-name pair).
- Each developer's untracked `.env` for local test runs (FT-7).

## Acceptance criteria

```gherkin
Scenario: Test user can log in
  When I log in through the SPA (TK-26) as test.student@example.com
  Then I am redirected back with a code and the ID token name is "Test Student"

Scenario: No credentials in the repo
  When I search the repository for the test passwords
  Then nothing is found
  And the GitHub secrets exist with the agreed names
```
