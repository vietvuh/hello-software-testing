# Test design: FT-11 Show user information from the JWT

| Field | Value |
| --- | --- |
| Feature | [FT-11](../../epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md) |
| Tasks under test | [TK-66](../../epics-and-stories/EP-5-profile-page/FT-11-tasks/TK-66-profile-user-information.md) profile user information |
| Requirements | REQ-APP-18 |
| Level | End-to-end (through the browser), tag `@e2e` |
| Test cases | [test-cases/](test-cases/) |

## Table of contents

- [Scope](#scope)
- [Test basis](#test-basis)
- [Test environment](#test-environment)
- [Techniques](#techniques)
  - [What the page shows](#what-the-page-shows)
  - [Claim partitions](#claim-partitions)
- [Coverage](#coverage)
- [Not covered](#not-covered)
- [Open questions](#open-questions)

## Scope

In (TK-66): the profile card with the claims of the ID token, its fallbacks, and reaching it
after a login that starts from the landing page.

Out of scope:

- Who may open the page, and the redirect to Login: [FT-10](../FT-10/test-design.md).
- Login, logout and silent login: [FT-8](../FT-8/test-design.md), [FT-13](../FT-13/test-design.md).
- Claims of the access token (OQ-12).

## Test basis

- [FT-11](../../epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md) and
  TK-66 Acceptance Criteria.
- [product.md](../../../.kiro/steering/product.md): pages.
- [DEC-39, DEC-40](../../requirements/decisions.md).

## Test environment

The frontend runs on `http://localhost:5173`.

**Public cases (TC-PROF-01 to 11)** need no tenant and no credentials. `config.json`, `/hello`,
`/greeting` and Auth0 are stubbed, and the user is signed in as in
[FT-10](../FT-10/test-design.md#test-environment). The claims of the stub ID token are the test
data of each case.

The **standard claims**, used unless a case says otherwise:

| Claim | Value |
| --- | --- |
| `sub` | `stub\|user` |
| `name` | `Test Student` |
| `nickname` | `test.student` |
| `email` | `test.student@example.com` |
| `email_verified` | `true` |
| `picture` | absent |
| `exp` | `4102444800` (1 January 2100, 00:00 UTC) |

The browser uses locale `en-GB` and time zone `UTC`, so the expiry reads the same everywhere.

**Secured cases (TC-PROF-12 to 14)** use the real tenant, start with no cookies and record no
trace, video or screenshot. Expected values are read from the ID token, so no real name or
email is written into a test.

## Techniques

### What the page shows

Under the `Profile` heading, one card:

| Item | Source claim | When the claim is missing or blank |
| --- | --- | --- |
| Picture, accessible name "Profile picture" | `picture` | initials from `name`; a person icon without a name |
| Card heading | `name` | `Not provided` |
| Email | `email` | `Not provided`, and no badge |
| Badge after the email | `email_verified` | no badge (`true`: `Verified`, `false`: `Not verified`) |
| Nickname | `nickname` | `Not provided` |
| User ID | `sub` | always present in a valid ID token |
| Session expires | `exp` | always present in a valid ID token |

Initials are the first letters of the first and the last word of the name, in upper case; one
word gives one letter.

### Claim partitions

| Partition | Example | Cases |
| --- | --- | --- |
| All claims present | standard claims | TC-PROF-01, 10, 11, 12 |
| No picture | standard claims | TC-PROF-02 |
| Picture loads | an `https` image | TC-PROF-03 |
| Picture does not load | the image answers `404` | TC-PROF-04 |
| Claims missing or blank | only `sub`; `name` = `"  "` | TC-PROF-05 |
| `email_verified` | `true`, `false`, absent | TC-PROF-06 |
| Long and non-ASCII values | 200 characters; `Nguyễn Thị Ánh` | TC-PROF-07 |
| Markup in a claim | `<img src=x onerror=…>` | TC-PROF-08 |
| Tokens present in the app | stub and real tokens | TC-PROF-09, 13 |
| Signed out again | after **Logout** | TC-PROF-14 |

## Coverage

| Source | Acceptance criterion | Test cases |
| --- | --- | --- |
| FT-11, TK-66 | "Show user information" | TC-PROF-01, 11, 12 |
| FT-11, TK-66 | "Claim is missing" | TC-PROF-02, 04, 05 |
| TK-66 | "Picture from the token" | TC-PROF-03 |
| TK-66 | "Email verification is shown" | TC-PROF-06 |
| TK-66 | "Unusual values stay readable" | TC-PROF-07 |
| TK-66 | "Claims are shown as text" | TC-PROF-08 |
| FT-11, TK-66 | "Token is not shown" | TC-PROF-09, 13 |
| TK-66 | "No backend call" | TC-PROF-10 |
| TK-66 | "Login from the landing page" | TC-PROF-12 |
| TK-66 | "After logout the information is gone" | TC-PROF-14 |

## Not covered

| Item | Why |
| --- | --- |
| A claim that is not a string (number, object) | Auth0 does not issue it; TK-66 unit tests cover it |
| A real user without a name or picture | The stub covers the partitions; the tenant's database users always get a picture |
| Screen reader output | Only accessible names and roles are checked |

## Open questions

| Question | Reading used in the cases |
| --- | --- |
| FT-11 scope 1 lists "when the session expires" and `nickname`, scope 2 lists neither on the card. | Both are shown; the expiry is the ID token `exp`, not the end of the Auth0 session (DEC-39, Proposed). |
| What exactly are the fallbacks? | The table in [What the page shows](#what-the-page-shows) (DEC-40, Proposed). |
| [OQ-12](../../requirements/decisions.md): also show access-token claims? | No, not in this feature. |
| [OQ-28](../../requirements/decisions.md): a database user's name is the e-mail address. | The page shows what the token holds. |
