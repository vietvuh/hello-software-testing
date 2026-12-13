# Test design: FT-10 Profile access guard

| Field | Value |
| --- | --- |
| Feature | [FT-10](../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) |
| Tasks under test | [TK-64](../../epics-and-stories/EP-5-profile-page/FT-10-tasks/TK-64-profile-access-guard.md) Profile access guard |
| Requirements | REQ-APP-22 |
| Level | End-to-end (through the browser), tag `@e2e` |
| Test cases | [test-cases/](test-cases/) |

## Table of contents

- [Scope](#scope)
- [Test basis](#test-basis)
- [Test environment](#test-environment)
- [Techniques](#techniques)
  - [State transitions](#state-transitions)
  - [Decision table](#decision-table)
  - [Ways to reach the profile page](#ways-to-reach-the-profile-page)
- [Effect on earlier cases](#effect-on-earlier-cases)
- [Coverage](#coverage)
- [Not covered](#not-covered)
- [Open questions](#open-questions)

## Scope

In (TK-64): who may open `/#/profile`, the redirect to `/#/login`, the loading state while the
session is checked, and the way back to the profile page after login, including a login that
starts from the landing page.

Out of scope:

- The content of the profile page (FT-11): these cases only check its `Profile` heading.
- The login, logout and silent login mechanics: [FT-8](../FT-8/test-design.md),
  [FT-13](../FT-13/test-design.md).
- Backend authorization: the profile page calls no API.

## Test basis

- [FT-10](../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md) and TK-64
  Acceptance Criteria.
- [product.md](../../../.kiro/steering/product.md): pages.
- [DEC-34, DEC-37, DEC-38](../../requirements/decisions.md).

## Test environment

The frontend runs on `http://localhost:5173`.

**Public cases (TC-GUARD-01 to 10)** need no tenant and no credentials. `config.json`, `/hello`,
`/greeting` and Auth0 are stubbed as in [FT-13](../FT-13/test-design.md#test-environment) and
[FT-12](../FT-12/test-design.md#test-environment):

- A **visitor** has no cookie.
- A **signed-in user** has the SDK hint cookie, and the hidden `/authorize` is answered with
  tokens.
- A **login** is arranged by answering the full-page `/authorize` with a `code` and
  `/oauth/token` with tokens.

**Secured cases (TC-GUARD-11 to 13)** use the real tenant, start with no cookies and record no
trace, video or screenshot.

## Techniques

### State transitions

```text
                  open /#/profile
                        │
                        ▼
                     LOADING ──── session restored ────▶ SIGNED IN ──▶ Profile page
                        │                                  ▲   │
                   no session                              │   │ Logout
                        ▼                                  │   ▼
                  VISITOR on /#/login ──── login ──────────┘  VISITOR
                        ▲                                       │
                        └────────── open /#/profile ────────────┘
```

### Decision table

What happens on a fresh load of `/#/profile`:

| Hint cookie | Hidden check | Full-page check | Result | Cases |
| --- | --- | --- | --- | --- |
| no | not run | not run | `/#/login` | TC-GUARD-01, 11, 13 |
| yes | not answered yet | — | loading, URL unchanged | TC-GUARD-04 |
| yes | code | not run | Profile | TC-GUARD-03, 12 |
| yes | `login_required` | `login_required` | `/#/login`, no message | TC-GUARD-05 |
| yes | `login_required` | code | Profile | TC-GUARD-06 |
| yes | `consent_required` or `interaction_required` | not run | `/#/login` | TC-GUARD-07 |

### Ways to reach the profile page

| Start | Login | Ends on | Cases |
| --- | --- | --- | --- |
| Redirected from `/#/profile` | succeeds | `/#/profile` | TC-GUARD-08, 11 |
| Redirected from `/#/profile` | cancelled, then succeeds | `/#/profile` | TC-GUARD-09 |
| Landing page, **Login** | succeeds | `/`, then **Profile** | TC-GUARD-10, 12 |

## Effect on earlier cases

[TC-SHELL-01](../FT-2/test-cases/TC-SHELL-01-TK-17-known-routes.md) opens `/#/profile` as a
visitor. It expected the `Profile` heading; with the guard a visitor sees `Login`, so TK-65
changed that row of the case and its test. TK-64 and TK-65 must be merged together.

## Coverage

| Source | Acceptance criterion | Test cases |
| --- | --- | --- |
| FT-10, TK-64 | "Visitor is redirected to Login" | TC-GUARD-01, 05, 07, 11 |
| TK-64 | "The redirect is not a history step" | TC-GUARD-02 |
| FT-10, TK-64 | "Signed-in user stays on Profile" | TC-GUARD-03, 06, 12 |
| TK-64 | "Loading while the session is checked" | TC-GUARD-04 |
| FT-10, TK-64 | "Return to Profile after login" | TC-GUARD-08, 09, 11 |
| TK-64 | "Login from the landing page" | TC-GUARD-10, 12 |
| FT-10, TK-64 | "After logout Profile is no longer reachable" | TC-GUARD-13 |

## Not covered

| Item | Why |
| --- | --- |
| A silent check with no answer on `/#/profile` | The 10 second limit is one SDK setting, tested by [TC-SILENT-07](../FT-13/test-cases/TC-SILENT-07-TK-60-no-answer.md) |
| A forged return path in the history state | Cannot be arranged through the UI; TK-64 unit tests allow only `/profile` |
| The session ends while the profile page is open | The page calls no API, so nothing notices until the next load |

## Open questions

| Question | Reading used in the cases |
| --- | --- |
| [OQ-11](../../requirements/decisions.md): after the redirect, return to `/#/profile` or to `/`? | `/#/profile` (DEC-37, Proposed). |
| Should the full-page silent check also run from `/#/profile`? REQ-APP-23 names only the landing and login pages. | Yes (DEC-38, Proposed). Without it a reload of the profile page asks for login again in browsers that block the Auth0 cookie in an iframe. |
