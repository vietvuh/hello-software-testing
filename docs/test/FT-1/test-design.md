# Test design: FT-1 Backend application layout

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Tasks with API behaviour | [TK-4](../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-4-error-model-and-not-found.md) not-found handling, [TK-5](../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md) health endpoint, [TK-31](../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-31-cors-configuration.md) CORS |
| Requirements | REQ-APP-08, REQ-APP-09, REQ-APP-24 |
| Level | Functional API (black-box, over HTTP) |
| Test cases | [test-cases/](test-cases/) |

## Table of contents

- [Scope](#scope)
- [Test basis](#test-basis)
- [Health check (TK-5)](#health-check-tk-5)
  - [Equivalence partitioning](#equivalence-partitioning)
- [Not-found handling (TK-4)](#not-found-handling-tk-4)
  - [Decision table](#decision-table)
  - [Equivalence partitioning](#equivalence-partitioning-1)
  - [Boundary (near misses)](#boundary-near-misses)
- [CORS (TK-31)](#cors-tk-31)
  - [Origin decision table](#origin-decision-table)
  - [Partitions and boundaries](#partitions-and-boundaries)
- [Coverage](#coverage)
- [Open questions](#open-questions)

## Scope

In:

- `GET /backend/v0/health` while the service is up (TK-5).
- What a client receives for any request under `/backend/*` that the API spec does not
  define, and where that rule stops (TK-4).
- Which browser origins may call the API (TK-31).

Out of scope:

- `/hello` and `/greeting`: in the spec, but delivered by other features.
- Start-up configuration of CORS (`.env`, invalid values): not observable over HTTP. Unit tests
  `TC-CORS-07` to `TC-CORS-09` cover it.
- `500` for an internal error: a client cannot trigger it. Unit tests `TC-ERR-12` and
  `TC-ERR-13` cover it.
- `401` bodies: no private endpoint exists yet (FT-9). Unit tests `TC-ERR-09` and
  `TC-ERR-10` cover their rendering.
- A "down" health answer: the spec defines none.
- Unit tests in general, for example `TC-HEALTH-01` to `TC-HEALTH-03`
  ([unit-tests/](unit-tests/)).

## Test basis

- [openapi.yaml](../../../backend/api/openapi.yaml): `GET /backend/v0/health`, schema
  `Health`, `components.responses.NotFound` and the description under `info`.
- [product.md](../../../.kiro/steering/product.md): health and "Not found".
- [DEC-21](../../requirements/decisions.md): the `OPTIONS` exception.
- [product.md](../../../.kiro/steering/product.md) "CORS", DEC-22, 23 and 26.
- TK-4, TK-5 and TK-31 Acceptance Criteria.

## Health check (TK-5)

### Equivalence partitioning

The operation takes no input, so the partitions are about what a client may send anyway.
Every partition must give the same `200` answer.

| Input | Partition | Values used |
| --- | --- | --- |
| `Authorization` | Absent | no header |
| `Authorization` | Meaningless token | `Bearer abc` |
| `Authorization` | Empty bearer | `Bearer ` |
| `Authorization` | Other scheme | `Basic dXNlcjpwYXNz` |
| Query string | Unexpected parameter | `?verbose=1` |
| `Accept` | A type the API does not serve | `application/xml` |

## Not-found handling (TK-4)

Expected body for every "not found" case, compared exactly:

```json
{ "error-code": "ERR_NOT_FOUND", "error-message": "Page not Found" }
```

### Decision table

| Rule | R1 | R2 | R3 | R4 | R5 |
| --- | --- | --- | --- | --- | --- |
| Path is under `/backend` | Yes | Yes | Yes | Yes | No |
| Path is in the spec | Yes | Yes | Yes | No | - |
| Method | in the spec | `OPTIONS` | any other | any | - |
| **Expected** | the operation's response | 204, no body | 404 `ERR_NOT_FOUND` | 404 `ERR_NOT_FOUND` | 404 without the shared body |

A CORS preflight is not in this table: it follows REQ-APP-24 (TK-31), and returns `204` even
on an unknown path.

### Equivalence partitioning

| Input | Partition | Values used |
| --- | --- | --- |
| Path | Unknown resource | `/backend/v0/nope` |
| Path | Unknown version | `/backend/v1/health` |
| Path | Prefix only | `/backend`, `/backend/`, `/backend/v0`, `/backend/v0/` |
| Path | Outside the rule | `/`, `/backendx` |
| Method on a known path | Unsupported, write | `POST`, `PUT`, `PATCH`, `DELETE` |
| Method on a known path | Unsupported, read without body | `HEAD` |
| Method on a known path | Unsupported, uncommon | `PROPFIND` |
| Method on a known path | Allowed exception | `OPTIONS` |
| Credentials | Sent to an unknown path | `Authorization: Bearer abc` |

### Boundary (near misses)

Paths one small change away from a real one, where a loose router would answer by mistake:

| Change | Value |
| --- | --- |
| Trailing slash | `/backend/v0/health/` |
| One extra character | `/backend/v0/healthz` |
| Letter case | `/backend/v0/HEALTH`, `/BACKEND/v0/health` |
| Double slash | `/backend//v0/health` |
| Prefix without separator | `/backendx` |

## CORS (TK-31)

### Origin decision table

| Rule | C1 | C2 | C3 | C4 |
| --- | --- | --- | --- | --- |
| Request is a preflight | Yes | Yes | No | No |
| `Origin` is listed | Yes | No | Yes | No or absent |
| **Status** | 204 | 204 | as without CORS | as without CORS |
| `Access-Control-Allow-Origin` | the origin | absent | the origin | absent |

### Partitions and boundaries

| Input | Partition | Values used |
| --- | --- | --- |
| `Origin` | Listed | `http://localhost:5173`; `http://a.test`, `http://b.test` |
| `Origin` | Unrelated | `http://evil.example` |
| `Origin` | Near miss: port, scheme, host | `http://localhost:5174`, `https://localhost:5173`, `http://localhost.evil.example:5173` |
| `Origin` | Opaque | `null` |
| `Origin` | Absent | no header |
| Path in a preflight | Known and unknown | `/backend/v0/health`, `/backend/v0/nope` |

## Coverage

| Task | Acceptance criterion or rule | Test cases |
| --- | --- | --- |
| TK-5 | AC "Health check": status, body, `Content-Type` | TC-HEALTH-04 |
| TK-5 | Public endpoint (no credentials needed) | TC-HEALTH-05 |
| TK-5 | Extra client input is ignored | TC-HEALTH-06 |
| TK-5 | AC "Full-router tests" | Unit tests, not part of functional testing |
| TK-4 | AC "Not found": `GET /backend/v0/nope` | TC-ERR-16 |
| TK-4 | AC "Not found": `GET /backend/v1/health` | TC-ERR-17 |
| TK-4 | AC "Not found": `POST` and `DELETE /backend/v0/health` | TC-ERR-19 |
| TK-4 | AC "Internal error does not leak details" | Not testable through the API (see Scope) |
| TK-4 | AC "OPTIONS on a known path" (DEC-21) | TC-ERR-24 |
| TK-4 | Other unsupported methods | TC-ERR-19, TC-ERR-20, TC-ERR-21 |
| TK-4 | Near misses | TC-ERR-18 |
| TK-4 | Rule stops at `/backend/*` (R5) | TC-ERR-22 |
| TK-4 | Credentials do not change the answer | TC-ERR-23 |
| TK-31 | AC "Preflight from an allowed origin", "HEAD is not advertised" | TC-CORS-01 |
| TK-31 | AC "Preflight from another origin" | TC-CORS-02, TC-CORS-06 |
| TK-31 | AC "Error responses are readable by the frontend" | TC-CORS-03 |
| TK-31 | Rule C4 | TC-CORS-04 |
| TK-31 | AC "Several origins" | TC-CORS-05 |
| TK-31 | `.env`, invalid origin and wildcard scenarios | Unit tests TC-CORS-07 to TC-CORS-09 |

## Open questions

- The `Health` schema only says that `status` is a string. The value `UP` comes from
  `product.md` ("e.g.") and the TK-5 AC. The test cases assert `UP`; consider adding
  `enum: [UP]` to the spec so the contract says it too.
