# EP-5 Profile page

| Field | Value |
| --- | --- |
| Issue | [#8](https://github.com/vietvuh/hello-software-testing/issues/8) |
| Status | Draft |
| Requirements | REQ-APP-18, 22 ([docs/requirements](../../requirements/README.md)) |
| Owner | Viet (PO) |

## Goal

Signed-in users can see who they are signed in as, from the information in their Auth0
token. Visitors who try to open the Profile page are sent to the Login page.

## Scope

- In: the Profile page at `http://<frontend>/#/profile`, its access rule (signed-in only,
  otherwise redirect to `/#/login`), and the user information shown from the JWT.
- Out: the **Profile** button in the top bar and the personal greeting on the landing page
  (EP-2, FT-12); login and logout themselves (EP-4, FT-8).

## Features

| ID | Feature | Status | Issue |
| --- | --- | --- | --- |
| [FT-10](FT-10-profile-access-guard.md) | Profile access guard (redirect to Login when not signed in) | Draft | [#18](https://github.com/vietvuh/hello-software-testing/issues/18) |
| [FT-11](FT-11-profile-user-information.md) | Show user information from the JWT | Draft | [#19](https://github.com/vietvuh/hello-software-testing/issues/19) |

## Risks and non-functional needs

- Show only what the token holds; do not call extra APIs or store the token to render it.
- Do not display the raw token itself (it is a bearer credential).

## Test strategy

- E2E (Playwright `@e2e`): visitor opening `/#/profile` lands on `/#/login`; signed-in test
  user sees their name and email.
- Unit (frontend): guard logic and claim rendering with fake tokens (missing claims, long
  names, no picture).
