# Test design: FT-5 Backend Welcome API

| Field | Value |
| --- | --- |
| Feature | [FT-5](../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) |
| Tasks under test | [TK-52](../../epics-and-stories/EP-2-landing-page/FT-5-tasks/TK-52-welcome-api.md) Welcome API |
| Requirements | REQ-APP-01, REQ-APP-09, REQ-APP-24 |
| Level | Functional API (black-box, over HTTP), tag `@api` |
| Test cases | [test-cases/](test-cases/) |

## Table of contents

- [Scope](#scope)
- [Test basis](#test-basis)
- [Test environment](#test-environment)
- [Techniques](#techniques)
  - [Application name partitions](#application-name-partitions)
  - [Method decision table](#method-decision-table)
  - [Client input and origin](#client-input-and-origin)
  - [Near misses](#near-misses)
- [Coverage](#coverage)
- [Open questions](#open-questions)

## Scope

In:

- `GET /backend/v0/hello`: status, content type and body (TK-52).
- The application name in the message: configured, missing, blank, special characters.
- Which methods, paths and browser origins the endpoint accepts.

Out of scope:

- The landing page that shows the message (FT-4), and `/greeting` (FT-12).
- Performance of `/hello` (k6, planned separately).
- How the handler reads its configuration: covered by unit tests in TK-52.
- The general CORS and not-found rules already covered by
  [FT-1](../FT-1/test-design.md); only their effect on `/hello` is checked here.

## Test basis

- [openapi.yaml](../../../backend/api/openapi.yaml): `GET /backend/v0/hello`, schema
  `Message`, `components.responses.NotFound` and the description under `info`.
- [product.md](../../../.kiro/steering/product.md): "`GET /backend/v0/hello`", "Not found", "CORS".
- [FT-5](../../epics-and-stories/EP-2-landing-page/FT-5-backend-welcome-api.md) and TK-52
  Acceptance Criteria.
- [DEC-11, DEC-21, DEC-27](../../requirements/decisions.md).

## Test environment

- Most cases use the running backend on `http://localhost:8000` with
  `CORS_ALLOWED_ORIGINS=http://localhost:5173`, whatever its `APP_NAME`.
- TC-HELLO-02, 03 and 04 need a chosen `APP_NAME`, so each starts a second backend on a free
  port. The running one is not changed.
- No Auth0 tenant and no credentials are needed. All cases are `public`.

## Techniques

### Application name partitions

| `APP_NAME` | Partition | Value used | Name in the message | Case |
| --- | --- | --- | --- | --- |
| Set | Normal text | `Hello Testing` | the value | TC-HELLO-02 |
| Set | Special characters | quotes, `&`, `<>`, non-ASCII | the value | TC-HELLO-04 |
| Not set | Missing | - | `Hello Software Testing` | TC-HELLO-03 |
| Set | Empty (boundary) | `""` | `Hello Software Testing` | TC-HELLO-03 |
| Set | Spaces only (boundary) | `"   "` | `Hello Software Testing` | TC-HELLO-03 |

### Method decision table

| Rule | R1 | R2 | R3 | R4 |
| --- | --- | --- | --- | --- |
| Method | `GET` | `OPTIONS` | `HEAD` | any other |
| **Status** | 200 | 204 | 404 | 404 |
| **Body** | welcome message | empty | empty | `ERR_NOT_FOUND` |
| Cases | TC-HELLO-01 | TC-HELLO-07 | TC-HELLO-06 | TC-HELLO-06 |

### Client input and origin

The operation takes no input, so anything a client sends must not change the answer
(TC-HELLO-05). For the origin, one listed and one unlisted value are enough (TC-HELLO-08):
the near-miss origins are covered for every path by TC-CORS-06.

### Near misses

| Change to `/backend/v0/hello` | Value |
| --- | --- |
| Trailing slash | `/backend/v0/hello/` |
| Letter case | `/backend/v0/Hello` |
| One extra character | `/backend/v0/helloo` |
| Other version | `/backend/v1/hello` |

## Coverage

| Source | Acceptance criterion or rule | Test cases |
| --- | --- | --- |
| FT-5, TK-52 | "Welcome message uses the configured name" | TC-HELLO-01, 02 |
| TK-52 | "Name is not set" (DEC-27) | TC-HELLO-03 |
| TK-52 | "Name with special characters" | TC-HELLO-04 |
| TK-52 | "Public endpoint" | TC-HELLO-05 |
| FT-5, TK-52 | "Unsupported method" | TC-HELLO-06, 07 |
| FT-5, TK-52 | "Browser call from the frontend origin" | TC-HELLO-08 |
| product.md | "Not found" for near misses | TC-HELLO-09 |

## Open questions

| Question | Effect on the cases |
| --- | --- |
| Are spaces around a non-blank `APP_NAME` removed (for example `"  Demo  "`)? No source says. | Not tested. |
| Is there a longest allowed name? No source says. | Not tested. |
