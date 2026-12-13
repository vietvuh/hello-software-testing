# Requirements Document

## Introduction

The profile page is a heading only. TK-66 shows the signed-in user's information from the ID
token. This spec covers `frontend/` only. The end-to-end tests are
[TK-67](../tk-67-e2e-profile-user-information/requirements.md).

Sources: [FT-11](../../../docs/epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md),
[TK-66](../../../docs/epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-66-profile-user-information.md),
the [FT-11 test design](../../../docs/test/FT-11/test-design.md), REQ-APP-18, DEC-39, DEC-40,
OQ-12, OQ-28.

## Requirements

### Requirement 1: Profile card

**User Story:** As a signed-in user, I want to see who I am signed in as, so that I know which
account the app uses.

#### Acceptance Criteria

1. WHILE signed in, THE profile page SHALL keep the `Profile` heading and show a card with the
   name as its heading, the email, the nickname, the user ID and the expiry of the ID token.
2. THE app SHALL show a badge `Verified` or `Not verified` after `email_verified`.
3. THE app SHALL NOT call the backend for this page.

Test cases: TC-PROF-01, 06, 10, 11, 12.

### Requirement 2: Picture

#### Acceptance Criteria

1. IF the token has an `https` picture, THEN THE app SHALL show it.
2. IF there is none, or it does not load, THEN THE app SHALL show the initials, or a person
   icon without a name.
3. THE picture area SHALL have the accessible name "Profile picture" in every case.

Test cases: TC-PROF-02, 03, 04.

### Requirement 3: Unusual claims

#### Acceptance Criteria

1. IF a claim is absent, blank or not a string, THEN THE app SHALL show `Not provided`.
2. THE app SHALL show every value as plain text, and long values without horizontal scrolling.

Test cases: TC-PROF-05, 07, 08.

### Requirement 4: Security and quality

#### Acceptance Criteria

1. THE page SHALL NOT hold a raw token, and the app SHALL store none.
2. AFTER logout, no profile value SHALL remain on screen.
3. Component tests, lint, format, type check, coverage and build SHALL pass, the earlier E2E
   tests SHALL pass, and `frontend/design/` SHALL match.

Test cases: TC-PROF-09, 13, 14.

## Out of scope

Guard and login flow (TK-64), access-token claims (OQ-12), editing the profile.

## Open points

| Point | Reading used here | Who decides |
| --- | --- | --- |
| Card content and meaning of the expiry (DEC-39) | ID token `exp` | PO |
| Fallbacks (DEC-40) | As in the test design | PO |
