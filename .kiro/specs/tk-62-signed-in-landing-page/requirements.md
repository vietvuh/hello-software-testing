# Requirements Document

## Introduction

After login the landing page looks almost like the visitor page: only **Logout** replaced
**Login**. TK-62 makes it personal: it greets the user with the message of the private
greeting API and adds **Profile**. The greeting API exists; this spec covers `frontend/` only.
The end-to-end tests are [TK-63](../tk-63-e2e-signed-in-landing-page/requirements.md).

Sources: [FT-12](../../../docs/epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md),
[TK-62](../../../docs/epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-62-signed-in-landing-page.md),
the [FT-12 test design](../../../docs/test/FT-12/test-design.md),
[product.md](../../steering/product.md), REQ-APP-03, 16, 17, DEC-28, DEC-31, DEC-32, DEC-35,
DEC-36, OQ-27, OQ-28.

## Glossary

| Term | Meaning |
| --- | --- |
| Signed in | The app holds tokens (after login or silent login) |
| Visitor view | Welcome message and **Login** |
| Signed-in view | Greeting, **Profile** and **Logout** |
| Session over | No access token can be obtained (`login_required`, `missing_refresh_token`), or the backend answers `401` |

## Requirement analysis

| Source requirement | What TK-62 must do | Current state |
| --- | --- | --- |
| REQ-APP-16: greet the signed-in user | Call `/greeting` with the access token | The welcome message is shown to everyone |
| REQ-APP-17: Profile and Logout | Add **Profile** | Only **Logout** (TK-58) |
| REQ-APP-03: private API with a JWT | Send `Authorization: Bearer` | The client supports it, nothing uses it |
| FT-12 scope 5: `401` | Sign out, visitor view | The client only raises an `ApiError` |

Checked on the real tenant: `/greeting` answers `200` with `Hello <full-name>`, and CORS
allows the `Authorization` header.

## Requirements

### Requirement 1: Greeting

**User Story:** As a signed-in user, I want to be greeted by name, so that I know the app
knows me.

#### Acceptance Criteria

1. WHEN a signed-in user is on `/`, THE app SHALL call `GET /backend/v0/greeting` with the
   access token from `getAccessTokenSilently()`.
2. WHEN it answers with a message, THE app SHALL show it as the page heading, as plain text.
3. THE app SHALL NOT call `/hello` for a signed-in user, or `/greeting` for a visitor.
4. WHILE the call is pending, THE page SHALL show a loading indicator.

Test cases: TC-LAND-08, 11, 14, 15, 16, 17.

### Requirement 2: Top bar

#### Acceptance Criteria

1. WHILE signed in, THE top bar SHALL show **Profile** and **Logout**, and no **Login**.
2. WHEN **Profile** is clicked, THE app SHALL go to `/#/profile` without reloading.
3. A visitor SHALL see no **Profile**.

Test cases: TC-LAND-09, 10, 15.

### Requirement 3: Session over

**User Story:** As a user whose token is no longer accepted, I want the normal visitor page,
so that I can log in again.

#### Acceptance Criteria

1. IF the session is over, THEN THE app SHALL sign out locally, without leaving the app, and
   show the visitor view with no error (DEC-35).
2. THE next fresh load SHALL send no request to Auth0.
3. THE app SHALL NOT retry a `401`.

Test cases: TC-LAND-12.

### Requirement 4: Greeting not available

#### Acceptance Criteria

1. IF the call fails for any other reason, or the body has no usable `message`, THEN THE app
   SHALL show "Your greeting is not available right now. Please try again later." with no
   status, code or response text, and stay signed in (DEC-36).

Test cases: TC-LAND-13.

### Requirement 5: Security and quality

#### Acceptance Criteria

1. THE token SHALL be sent only in the `Authorization` header to the configured backend, and
   SHALL NOT be stored, logged or put into a URL or a query key.
2. AFTER logout, no greeting SHALL remain on screen or in the query cache.
3. Component tests, lint, format, type check, coverage and build SHALL pass, the existing E2E
   tests of the visitor SHALL still pass, and `frontend/design/` SHALL match.

Test cases: TC-LAND-18.

## Out of scope

The profile page and its guard (FT-10, FT-11).

## Open points

| Point | Reading used here | Who decides |
| --- | --- | --- |
| What a rejected token and other failures show (DEC-35, DEC-36) | Proposed | PO |
| End the Auth0 session too (OQ-27) | No | PO |
| The name of a database user is the e-mail (OQ-28) | Show what the API sends | PO |
