# TK-4 Shared error model and not-found handling

| Field | Value |
| --- | --- |
| Issue | [#25](https://github.com/vietvuh/hello-software-testing/issues/25) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-APP-09 |
| Depends on | TK-3 |
| Estimate | S |

## Description

Add `internal/apierror` with one error type and the error-code constants for all JSON
errors, `{"error-code": "...", "error-message": "..."}`,
and a custom Echo `HTTPErrorHandler`:

- Under `/backend/*`, Echo's 404 (unknown route) **and 405** (known path, wrong method)
  both become `404 {"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}`.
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

Scenario: Internal error does not leak details
  Given a handler panics
  Then the response is 500 with the shared error body and no stack trace
```

Covered by table-driven unit tests with `httptest`.
