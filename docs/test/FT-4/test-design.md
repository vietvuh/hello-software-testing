# Test design: FT-4 Landing page with top bar and welcome message

| Field | Value |
| --- | --- |
| Feature | [FT-4](../../epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md) |
| Tasks under test | [TK-54](../../epics-and-stories/EP-2-landing-page/FT-4-tasks/TK-54-landing-page.md) landing page |
| Requirements | REQ-APP-11, REQ-APP-13, REQ-APP-14 |
| Level | End-to-end (through the browser), tag `@e2e` |
| Test cases | [test-cases/](test-cases/) |

## Table of contents

- [Scope](#scope)
- [Test basis](#test-basis)
- [Test environment](#test-environment)
- [Techniques](#techniques)
  - [State transitions](#state-transitions)
  - [Response partitions](#response-partitions)
- [Effect on earlier cases](#effect-on-earlier-cases)
- [Coverage](#coverage)
- [Open questions](#open-questions)

## Scope

In:

- What a visitor sees on `/`: top bar, loading indicator, welcome message, error message
  (TK-54).
- That the page calls the backend given in `config.json`, without credentials.

Out of scope:

- The `/hello` contract itself: [FT-5](../FT-5/test-design.md).
- Login, the signed-in view and the greeting (FT-8, FT-12).
- The full local stack: [TC-STACK-04](../FT-6/test-cases/TC-STACK-04-TK-46-landing-shows-welcome.md)
  checks the page against the real backend.
- Retry timing: unit tests of the query defaults cover it.

## Test basis

- [FT-4](../../epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md)
  and TK-54 Acceptance Criteria.
- [product.md](../../../.kiro/steering/product.md): "Pages" and the landing page states.
- [openapi.yaml](../../../backend/api/openapi.yaml): `GET /backend/v0/hello`, schema `Message`.
- [DEC-28](../../requirements/decisions.md).

## Test environment

- The frontend runs on `http://localhost:5173`. No backend, Auth0 tenant or credentials are
  needed: all cases are `public`.
- `/config.json` is stubbed with the valid config of the
  [FT-2 test design](../FT-2/test-design.md#test-environment).
- `GET /backend/v0/hello` is stubbed with `page.route`. The backend is on another origin, so
  every stubbed answer must carry `Access-Control-Allow-Origin: http://localhost:5173`.

## Techniques

### State transitions

```text
        open / reload
              |
              v
   +------ LOADING (indicator) ------+
   | 200 with a message              | error status, no answer, unusable body
   v                                 v
MESSAGE SHOWN                     ERROR SHOWN
   |                                 |
   +------------ reload -------------+
```

| Transition | Case |
| --- | --- |
| Open → loading → message | TC-LAND-01, 02 |
| Open → error | TC-LAND-03, 04 |
| Error → reload → message | TC-LAND-05 |

### Response partitions

| Answer to `/hello` | Value used | Expected | Case |
| --- | --- | --- | --- |
| `200` with a message | `Welcome to Hello Testing` | message | TC-LAND-01 |
| `200` with markup in the message | `<img ...>` | shown as text | TC-LAND-07 |
| Client error | `404` | error | TC-LAND-03 |
| Server error | `500` | error | TC-LAND-03 |
| No answer | aborted | error | TC-LAND-03 |
| `200`, unusable body | not JSON, no `message`, not a string, empty | error | TC-LAND-04 |

## Effect on earlier cases

The message replaces the "Welcome" placeholder heading, so the landing page now depends on
`/hello`. TK-55 updates what FT-2 wrote for the placeholder:

| Case | Change |
| --- | --- |
| TC-CONFIG-01, 02, 03, 04, TC-SHELL-01, 05, TC-THEME-01 | Stub `/hello` and expect its message instead of "Welcome" |
| TC-CONFIG-05 to 08 | The "no app heading" check must also reject the welcome message, not only the exact text "Welcome" |
| TC-CONFIG-10 | No longer blocked: it is automated in TK-55 |

## Coverage

| Source | Acceptance criterion | Test cases |
| --- | --- | --- |
| FT-4, TK-54 | "Visitor sees the welcome message" | TC-LAND-01 |
| TK-54 | "Loading" | TC-LAND-02 |
| FT-4, TK-54 | "Backend unavailable" | TC-LAND-03 |
| TK-54 | "Unusable answer" | TC-LAND-04 |
| TK-54 | "Recovery" | TC-LAND-05 |
| FT-4, TK-54 | "Configured backend URL" | TC-LAND-06, TC-CONFIG-10 |
| TK-54 | "Message is plain text" | TC-LAND-07 |
| FT-4, TK-54 | "Login button opens the login page" | [TC-SHELL-04](../FT-2/test-cases/TC-SHELL-04-TK-17-login-navigates.md) |

## Open questions

| Question | Effect on the cases |
| --- | --- |
| Should the error offer a "Try again" button? No source asks for one. | Recovery is tested by reloading. |
| Is there a longest message the page must lay out well? | Not tested. |
