# Requirements Document

## Introduction

`/#/profile` shows its heading to everyone. TK-64 makes it a signed-in page and lets a user who
logs in from the landing page, or who was redirected from the profile page, reach it. This spec
covers `frontend/` only. The end-to-end tests are
[TK-65](../tk-65-e2e-profile-access-guard/requirements.md).

Sources: [FT-10](../../../docs/epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md),
[TK-64](../../../docs/epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md),
the [FT-10 test design](../../../docs/test/FT-10/test-design.md), REQ-APP-22, DEC-33, DEC-34,
DEC-37, DEC-38.

## Requirements

### Requirement 1: Guard

**User Story:** As the product owner, I want the profile page shown only to signed-in users, so
that nobody else sees it.

#### Acceptance Criteria

1. WHILE the SDK is loading, or the app is leaving for the full-page check, THE app SHALL show a
   loading indicator on `/#/profile` and not redirect.
2. IF the user is not signed in, THEN THE app SHALL go to `/#/login`, replacing the history
   entry, and SHALL NOT render the profile page.
3. WHILE signed in, THE app SHALL show the profile page.

Test cases: TC-GUARD-01 to 04, 07, 11, 13.

### Requirement 2: Return after login

#### Acceptance Criteria

1. WHEN a login started on the login page after the redirect succeeds, THE app SHALL go to
   `/#/profile`, showing a loading state and no other page on the way.
2. IF that login fails, THEN THE app SHALL show the usual message (DEC-33).
3. IF Auth0 refused it (cancel or error), THEN THE app SHALL keep the return path for the next
   attempt. A refused code exchange or a wrong `state` carries no `appState` and loses it.
4. THE app SHALL accept `/profile` as the only return path. Other logins SHALL end on `/`.

Test cases: TC-GUARD-08 to 11.

### Requirement 3: Session restore

#### Acceptance Criteria

1. WHEN the hidden check answers `login_required` on a fresh load of `/#/profile`, THE app SHALL
   do one full-page `prompt=none` check (DEC-38).
2. WHEN it succeeds, THE app SHALL return to `/#/profile`; WHEN it is refused, THE app SHALL end
   on `/#/login` with no message.

Test cases: TC-GUARD-05, 06, 12.

### Requirement 4: Security and quality

#### Acceptance Criteria

1. THE app SHALL store no token; the return path SHALL hold no token or user data.
2. Component tests, lint, format, type check, coverage and build SHALL pass, the earlier E2E
   tests SHALL pass (with the TC-SHELL-01 change of TK-65), and `frontend/design/` SHALL match.

## Out of scope

The content of the profile page (FT-11).

## Open points

| Point | Reading used here | Who decides |
| --- | --- | --- |
| Return to `/#/profile` (OQ-11, DEC-37) | Yes | PO |
| Full-page check from `/#/profile` (DEC-38) | Yes | PO |
