# TK-4 Shared error model and not-found handling

| Field | Value |
| --- | --- |
| Issue | [#25](https://github.com/vietvuh/hello-software-testing/issues/25) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Done |
| Requirements | REQ-APP-09 |
| Depends on | TK-3 |
| Estimate | S |

## Description

Add `internal/apierror` with one error type and the error-code constants for all JSON
errors, `{"error-code": "...", "error-message": "..."}`,
and a custom Echo `HTTPErrorHandler`:

- Under `/backend/*`, Echo's 404 (unknown route) **and 405** (known path, wrong method)
  both become `404 {"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}`.
- Exception: `OPTIONS` on a known path returns `204` for the CORS preflight (DEC-21).
- Other errors return the shared type with a sensible code; internal errors never leak
  details.
- Paths outside `/backend/*` are not covered (REQ-APP-09); they keep a plain 404.

This lands in the skeleton so every later endpoint inherits the rule.

## Acceptance criteria

```gherkin
Scenario Outline: Not found under /backend
  When a client sends <method> <path>
  Then the response is 404
  And the body is {"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}
  And the Content-Type is application/json

  Examples:
    | method | path                    |
    | GET    | /backend/v0/nope        |
    | GET    | /backend/v1/health      |
    | POST   | /backend/v0/health      |
    | DELETE | /backend/v0/health      |

Scenario: OPTIONS on a known path
  When a client sends OPTIONS /backend/v0/health
  Then the response is 204 with no body

Scenario: Internal error does not leak details
  Given a handler panics
  Then the response is 500 with the shared error body and no stack trace
```

Covered by table-driven unit tests with `httptest`.

## Automated tests

Functional API test design and cases:
[docs/test/FT-1/test-design.md](../../../test/FT-1/test-design.md).

Related unit test case on the health path:
[TC-HEALTH-03](../../../test/FT-1/unit-tests/TC-HEALTH-03-TK-5-other-methods-and-paths.md).

Run with `make test` in `backend/`. Example tests are in
`backend/internal/server/errorhandler_test.go` unless noted.

| Scenario | Automated test |
| --- | --- |
| Not found: `GET /backend/v0/nope` | `TestNotFoundUnderBackend` / `TC-ERR-01 not found under /backend` |
| Not found: `GET /backend/v1/health` | `TC-ERR-02 unknown version` |
| Not found: `POST /backend/v0/health` | `TC-ERR-03 POST on health` |
| Not found: `DELETE /backend/v0/health` | `TC-ERR-04 DELETE on health` |
| `/backend` and `/backend/` | `TC-ERR-05 bare /backend`, `TC-ERR-06 /backend/` |
| 405 maps to 404 without `Allow` header | `TestNotFoundDropsAllowHeaderOn405` |
| Registered route unaffected | `TestHandlerResponses` / `TC-ERR-07 successful route is unaffected` |
| Committed response left unchanged | `TC-ERR-08 committed response is left unchanged` |
| 401 `ERR_TOKEN_REQUIRED` rendered | `TC-ERR-09 token required` |
| 401 `ERR_ILLEGAL_TOKEN` rendered | `TC-ERR-10 illegal token` |
| Wrapped error rendered as carried | `TC-ERR-11 wrapped api error is rendered as carried` |
| Internal error does not leak details (panic) | `TestInternalError` / `TC-ERR-12 panic returns ERR_INTERNAL without details` |
| Internal error logged, `Authorization` value not logged | `TC-ERR-13 internal error is logged with its text but not the Authorization value` |
| Outside `/backend/*` keeps plain 404 | `TestOutsideBackendKeepsEchoDefault` / `TC-ERR-14 /backendx is not a backend path`, `TC-ERR-15 unrelated path` |
| Constructors: status, code, message, JSON | `TestConstructors` (`backend/internal/apierror/apierror_test.go`) |

Property tests (`testing/quick`, 100 cases each):

| Property | Test | File |
| --- | --- | --- |
| 1 Error body shape and round trip | `TestProperty_ErrorBodyShapeAndRoundTrip` | `backend/internal/apierror/apierror_property_test.go` |
| 2 Unmatched requests under `/backend` return `ERR_NOT_FOUND` | `TestPropertyUnmatchedBackendIsNotFound` | `backend/internal/server/errorhandler_property_test.go` |
| 3 `apierror.Error` values rendered as carried | `TestPropertyAPIErrorRendered` | `backend/internal/server/errorhandler_apierror_property_test.go` |
| 4 Internal errors do not leak details | `TestPropertyInternalErrorDoesNotLeak` | `backend/internal/server/errorhandler_internal_property_test.go` |
| 5 Paths outside `/backend` keep the default 404 | `TestPropertyOutsideBackendDefault404` | `backend/internal/server/errorhandler_outside_property_test.go` |
