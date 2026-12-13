# FT-11 Show user information from the JWT

| Field | Value |
| --- | --- |
| Issue | [#19](https://github.com/vietvuh/hello-software-testing/issues/19) |
| Epic | EP-5 |
| Status | Draft |
| Requirements | REQ-APP-18 ([docs/requirements](../../requirements/README.md)) |
| Area | frontend |

## Description

For a signed-in user, the Profile page shows the user information carried in the Auth0
token, read in the frontend without calling the backend.

## Scope

1. Read claims from the Auth0 **ID token** (via the Auth0 SDK): `name`, `nickname`,
   `email`, `email_verified`, `picture`, `sub`, and when the session expires.
2. Show them in a Material UI card: avatar (picture, or initials when missing), name, email
   with a verified badge, user ID (`sub`).
3. Missing claims are shown as "Not provided", never as errors or blank fields.
4. The raw token is never displayed.

Whether to also show the decoded access-token claims (audience, scopes) for teaching is
OQ-12.

## Feature acceptance criteria

```gherkin
Scenario: Show user information
  Given I am signed in as the Auth0 test user "Test Student" with email test.student@example.com
  When I open http://<frontend>/#/profile
  Then I see the name "Test Student"
  And I see the email "test.student@example.com"
  And I see my avatar or my initials

Scenario: Claim is missing
  Given my token has no picture claim
  When I open the Profile page
  Then my initials are shown instead of a picture

Scenario: Token is not shown
  When I open the Profile page
  Then the page does not show the raw ID or access token
```

## Candidate stories

- Profile card with name, email, avatar and user ID.
- Fallbacks for missing claims.

## Test focus

- Equivalence partitioning on claims: all present, some missing, unusual values (long
  name, non-ASCII characters).
- Accessibility: headings and labels usable with role locators.

## Tasks

| ID | Task | Status |
| --- | --- | --- |
| [TK-66](FT-11-tasks/TK-66-profile-user-information.md) | Profile page: user information from the ID token (frontend) | In progress |
| [TK-67](FT-11-tasks/TK-67-e2e-profile-user-information.md) | E2E tests with Playwright | In progress |

Test design: [docs/test/FT-11](../../test/FT-11/test-design.md).

## Dependencies

- FT-8 (signed-in state, ID token), FT-10 (guard), FT-3 (Auth0 profile and email scopes).

## Open questions

- OQ-12: also show decoded access-token claims (audience, scopes, expiry) as a teaching aid?
- [DEC-39, DEC-40](../../requirements/decisions.md) (Proposed): what the card shows, and the fallbacks.
