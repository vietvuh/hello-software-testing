# Requirements Document

## Introduction

After a login, the tokens exist only in the memory of one page. A reload or a new tab starts
with none. TK-60 makes the app get **new** tokens by itself, without a click, while the user's
Auth0 session is still valid.

This spec covers TK-60 (`frontend/`). The end-to-end tests are
[TK-61](../tk-61-e2e-silent-login/requirements.md). The design, including how the cookie is
written and how to check it, is in [design.md](design.md).

Sources: [FT-13](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md),
[TK-60](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md),
the [FT-13 test design](../../../docs/test/FT-13/test-design.md), REQ-APP-23, REQ-NFR-01,
DEC-08, DEC-34, OQ-13, OQ-26.

## Glossary

| Term | Meaning |
| --- | --- |
| Fresh load | Opening, reloading or opening in a new tab; the page memory is empty |
| Hint cookie | `auth0.<clientId>.is.authenticated=true` on the app's domain. It holds no token. It only says "this browser logged in before" |
| Auth0 session | Auth0's own `HttpOnly` cookies on the Auth0 domain. The app cannot read them |
| Hidden check | `/authorize?prompt=none` in an invisible iframe |
| Full-page check | The same request as a redirect of the whole page |
| Signed in | The app holds tokens. Until FT-12, visible as **Logout** in the top bar |
| Visitor | Not signed in; the top bar shows **Login** |

## What changes for the user

| Situation | Today (TK-58) | After TK-60 |
| --- | --- | --- |
| Reload after login | Visitor | Signed in |
| New tab after login | Visitor | Signed in |
| `/#/login` for a returning user | Login button | Goes to `/`, signed in |
| Auth0 session ended | Visitor | Visitor, no error |
| After logout | Visitor | Visitor |
| Never logged in | Visitor, no Auth0 request | Unchanged |

## Requirements

### Requirement 1: Remember that this browser logged in

**User Story:** As the app, I want to know whether this browser logged in before, so that I
ask Auth0 only when there is a chance of a session.

#### Acceptance Criteria

1. WHEN tokens are received, THE app SHALL have the hint cookie on its own domain.
2. THE hint cookie SHALL hold no token and no personal data.
3. IF there is no hint cookie at a fresh load, THEN THE app SHALL send no request to Auth0.

Test cases: TC-SILENT-01, 14.

### Requirement 2: Get new tokens on a fresh load

**User Story:** As a returning user, I want to be signed in when I open the app, so that I do
not log in again.

#### Acceptance Criteria

1. WHEN a fresh load of `/` or `/#/login` finds the hint cookie, THE app SHALL run the hidden
   check.
2. WHEN Auth0 returns a code, THE app SHALL exchange it for a **new** access token, ID token
   and refresh token, with no click.
3. THE app SHALL NOT restore a token from any browser storage.

Test cases: TC-SILENT-02, 10, 11.

### Requirement 3: What the user sees

#### Acceptance Criteria

1. WHEN the check succeeds on `/`, THE top bar SHALL show **Logout** and no **Login**.
2. WHEN a signed-in user is on `/#/login`, THE app SHALL go to `/`.
3. WHILE the check is running, THE landing and login pages SHALL show a loading indicator and
   the top bar neither **Login** nor **Logout**.

Test cases: TC-SILENT-02, 03, 06.

### Requirement 4: No session, no error

**User Story:** As a user whose session ended, I want the normal visitor page, so that I am
not shown an error for something I did not do.

#### Acceptance Criteria

1. IF Auth0 answers `login_required`, `consent_required` or `interaction_required`, THEN THE
   app SHALL show the visitor view with no error message.
2. IF the answer is `login_required`, THEN the next fresh load SHALL send no request to Auth0.
3. IF no answer arrives within 10 seconds (DEC-34), THEN THE app SHALL show the visitor view
   and stay on its own pages.

Test cases: TC-SILENT-04, 05, 07, 09, 12.

### Requirement 5: Full-page check when the hidden one cannot work

**User Story:** As a user of a browser that blocks third-party cookies, I want to be signed in
too.

A blocked cookie and an ended session give the same answer, `login_required`. So the app
cannot tell them apart and tries once more as a full page.

#### Acceptance Criteria

1. WHEN the hidden check answers `login_required` on `/` or `/#/login`, THE app SHALL do one
   full-page check.
2. WHEN it succeeds, THE user SHALL be signed in (and on `/`).
3. IF it fails, THEN THE app SHALL show the visitor view of the page the user was on, with no
   message, and SHALL NOT try again.
4. THE app SHALL NOT do a full-page check after a timeout or any other answer.

Test cases: TC-SILENT-04, 08, 09.

### Requirement 6: Logout stays logged out

#### Acceptance Criteria

1. WHEN the user logs out, THE hint cookie SHALL be removed and the Auth0 session ended.
2. THE next fresh load SHALL send no request to Auth0.

Test cases: TC-SILENT-13.

### Requirement 7: Tokens stay in memory

#### Acceptance Criteria

1. THE app SHALL keep `cacheLocation` as `memory`.
2. No token SHALL be in `localStorage`, `sessionStorage`, IndexedDB or a cookie.

Test cases: TC-SILENT-14.

### Requirement 8: Quality

#### Acceptance Criteria

1. Component tests SHALL cover each new behaviour.
2. Lint, format check, type check, unit tests with coverage and build SHALL pass.
3. The existing public E2E tests SHALL pass, and `frontend/design/` SHALL match the behaviour.

## Out of scope

The greeting (FT-12), the Profile guard (FT-10), and keeping the user signed in while offline.

## Open points

| Point | Reading used here | Who decides |
| --- | --- | --- |
| Blocked-cookie mitigation (OQ-13) | Full-page check (Requirement 5) | PO |
| 10 s limit (DEC-34) | Proposed | PO |
| Hint cookie lifetime (OQ-26) | SDK default, one day: after a day without a login or a check, the user logs in by clicking | PO |
