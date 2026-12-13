# Test design: FT-12 Signed-in landing page with personal greeting

| Field | Value |
| --- | --- |
| Feature | [FT-12](../../epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md) |
| Tasks under test | [TK-62](../../epics-and-stories/EP-2-landing-page/FT-12-tasks/TK-62-signed-in-landing-page.md) signed-in landing page |
| Requirements | REQ-APP-03, 16, 17 |
| Level | End-to-end (through the browser), tag `@e2e` |
| Test cases | [test-cases/](test-cases/) |

## Table of contents

- [Scope](#scope)
- [Test basis](#test-basis)
- [Test environment](#test-environment)
- [Techniques](#techniques)
  - [State transitions](#state-transitions)
  - [Partitions of the greeting answer](#partitions-of-the-greeting-answer)
- [Effect on earlier cases](#effect-on-earlier-cases)
- [Coverage](#coverage)
- [Not covered](#not-covered)
- [Open questions](#open-questions)

## Scope

In (TK-62): the signed-in landing page (greeting, its loading and error states), the
**Profile** button and the reaction to a rejected token.

Out of scope:

- The greeting API itself: implemented, and tested by the
  [FT-9 cases](../FT-9/test-design.md) (TC-GREET-01 to 10).
- Login, logout and silent login: [FT-8](../FT-8/test-design.md), [FT-13](../FT-13/test-design.md).
- The profile page content and its guard (FT-10, FT-11).

## Test basis

- [FT-12](../../epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md) and TK-62
  Acceptance Criteria.
- [product.md](../../../.kiro/steering/product.md): pages and the greeting contract.
- [openapi.yaml](../../../backend/api/openapi.yaml).
- [DEC-28, DEC-31, DEC-32, DEC-35, DEC-36](../../requirements/decisions.md).

## Test environment

The frontend runs on `http://localhost:5173`.

**Public cases (TC-LAND-08 to 15)** need no tenant and no credentials. `config.json` and
`/hello` are stubbed as in [FT-4](../FT-4/test-design.md), and `/greeting` is stubbed too. A
signed-in user is arranged as in [FT-13](../FT-13/test-design.md#test-environment): the SDK
hint cookie, and an Auth0 stub that answers the silent login with tokens.

**Secured cases (TC-LAND-16 to 18)** use the real tenant and backend, start with no cookies
and record no trace, video or screenshot. The expected name is read from the access token, so
no real name is written into a test.

## Techniques

### State transitions

```text
          login / silent login
 VISITOR ───────────────────────▶ SIGNED IN ── Profile ──▶ /#/profile
   ▲                                 │
   ├──────────── Logout ─────────────┤
   └──── 401 from /greeting ─────────┘
```

| State | Page | Top bar | Call | Cases |
| --- | --- | --- | --- | --- |
| Visitor | welcome message | Login | `/hello` | TC-LAND-15, 18 |
| Signed in | greeting | Profile, Logout | `/greeting` | TC-LAND-08, 09, 16, 17 |

### Partitions of the greeting answer

| `/greeting` answers | Shown | Signed in afterwards | Case |
| --- | --- | --- | --- |
| not yet | loading | yes | TC-LAND-11 |
| `200` with a message | the message | yes | TC-LAND-08, 16 |
| `200` with markup | the characters | yes | TC-LAND-14 |
| `401` (both error codes) | visitor view | no | TC-LAND-12 |
| `500`, no connection, unusable body | alert | yes | TC-LAND-13 |

## Effect on earlier cases

The signed-in page calls `/greeting`, so the public silent-login tests stub it (TK-63).
Without the stub, a stubbed sign-in reaches the real backend, gets `401` and is signed out.
TK-62 and TK-63 must be merged together.

## Coverage

| Source | Acceptance criterion | Test cases |
| --- | --- | --- |
| FT-12, TK-62 | "Greeting for a signed-in user" | TC-LAND-08, 09, 16 |
| FT-12, TK-62 | "Profile button" | TC-LAND-10, 18 |
| FT-12 | "Greeting API success body" | [TC-GREET-01](../FT-9/test-cases/TC-GREET-01-TK-56-valid-token.md), automated |
| FT-12, TK-62 | "Rejected token" | TC-LAND-12 |
| TK-62 | "Loading the greeting" | TC-LAND-11 |
| TK-62 | "Greeting not available" | TC-LAND-13 |
| TK-62 | "Name is shown as text" | TC-LAND-14 |
| TK-62 | "Visitor is unchanged" | TC-LAND-15 |
| TK-62 | "Signed-in view after a fresh load" | TC-LAND-17 |
| TK-62 | "After logout the greeting is gone" | TC-LAND-18 |

## Not covered

| Item | Why |
| --- | --- |
| A real `401` from the backend for this page | A test cannot make the tenant issue a token the backend rejects; TC-LAND-12 stubs the answer, FT-9 tests the rejection |
| A greeting for `sub` (no `full-name`) | Needs a second test user; the backend rule is covered by its unit tests |

## Open questions

| Question | Reading used in the cases |
| --- | --- |
| [OQ-27](../../requirements/decisions.md): should a rejected token also end the Auth0 session? | No, only the app signs out (DEC-35). |
| [OQ-28](../../requirements/decisions.md): for database users `full-name` is the e-mail address. Is that the intended name? | The page shows what the API sends. |
