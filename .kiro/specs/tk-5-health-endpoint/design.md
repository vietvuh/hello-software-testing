# Design Document

## Overview

TK-5 adds the health check as the first real handler and the pattern for later ones. Four small changes, all in `backend/`:

- `internal/handler/health.go`: `Health(c *echo.Context) error` returns `200 {"status":"UP"}`. It replaces `doc.go`; the package comment moves to `health.go`.
- `internal/server/routes.go`: `registerRoutes` registers `GET /health` in the `/backend/v0` group.
- `internal/handler/health_test.go`: table-driven unit test (TC-HEALTH-01).
- `internal/server/server_test.go`: full-router tests through `e.ServeHTTP` (TC-HEALTH-02, TC-HEALTH-03).

TK-3 and TK-4 already provide the server, middleware (recover, request ID, request logger, CORS) and the Error_Handler that maps 404 and 405 under `/backend/*` to `ERR_NOT_FOUND`. TK-5 needs no change to them: the registered `GET /health` route is served by the handler, and every other method on that path is a 405 from Echo, which the Error_Handler turns into 404 `ERR_NOT_FOUND`.

### Design decisions

| Decision | Choice | Reason |
| --- | --- | --- |
| Handler shape | Plain function `handler.Health`, no struct | The health check has no dependencies. `backend/design/design.md` sketches a `Handlers` struct for later endpoints; introduce it with the first handler that needs configuration (`/hello` needs `APP_NAME`), not before (YAGNI) |
| Response body | A named struct `healthResponse{Status string json:"status"}` and `c.JSON(http.StatusOK, ...)` | Typed, readable on a slide, field order and name fixed by the struct tag |
| Status value | Constant `statusUp = "UP"` | One definition, used by the handler only |
| Authentication | None | `/health` is public (`product.md`); probes carry no token |
| Dependency checks | None | The service has no database or downstream; "up" means "the process serves requests" |
| Unit test style | Table-driven, `httptest.NewRequest` + `echo.NewContext` | Matches AGENTS.md and the pattern students copy |
| Full-router tests | Added to existing `server_test.go`, reusing `newTestServer` | Same file and helper as TK-3 and TK-4 tests |
| Property-based tests | Not used | See Testing Strategy |

Echo v5.4.7 facts used: handlers have the signature `func(c *echo.Context) error` (`*echo.Context`, not an interface); `echo.NewContext(req, rec)` is a function that builds a context for unit tests; `c.JSON` sets `Content-Type: application/json`. Echo v5 serialises with `encoding/json` and ends the body with a newline, so tests compare with `assert.JSONEq` for the semantic body and also assert the exact bytes `{"status":"UP"}\n` once, so a field added by accident fails the test.

## Architecture

```mermaid
flowchart LR
    C[Client or probe] -->|GET /backend/v0/health| M[Recover, RequestID, Logger, CORS]
    M --> R[Echo router]
    R -->|route matched| H[handler.Health]
    H --> J[200 + status UP, application/json]
    R -->|path or method unmatched| E[Error_Handler from TK-4]
    E --> N[404 ERR_NOT_FOUND]
```

## Components and Interfaces

### `internal/handler/health.go`

```go
// Package handler holds the HTTP handlers, one file per endpoint.
package handler

const statusUp = "UP"

type healthResponse struct {
	Status string `json:"status"`
}

// Health reports that the service is up. GET /backend/v0/health, public.
func Health(c *echo.Context) error {
	return c.JSON(http.StatusOK, healthResponse{Status: statusUp})
}
```

`doc.go` is deleted. The package comment names health as the pattern for later handlers (hello, greeting).

### `internal/server/routes.go`

```go
func registerRoutes(e *echo.Echo) {
	v0 := e.Group("/backend/v0")
	v0.GET("/health", handler.Health)
}
```

The existing comment about the empty group is replaced. `server` imports `internal/handler`; `handler` does not import `server`, so there is no cycle.

### Tests

`internal/handler/health_test.go` (package `handler`):

- `TestHealth` titled `TC-HEALTH-01 health handler returns 200 UP`, table rows:

| Row | Request headers | Want |
| --- | --- | --- |
| no authorization | none | 200, `application/json`, `{"status":"UP"}` |
| with authorization | `Authorization: Bearer anything` | 200, `application/json`, `{"status":"UP"}` |

Each row builds `req := httptest.NewRequest(GET, "/backend/v0/health", nil)`, `rec := httptest.NewRecorder()`, `c := echo.NewContext(req, rec)`, calls `Health(c)`, then asserts `require.NoError`, status, `Content-Type` prefix `application/json`, and `assert.JSONEq` on the body. One extra assertion checks the exact bytes.

`internal/server/server_test.go` additions, using `newTestServer(t)` and `e.ServeHTTP`:

- `TestHealthEndpoint`, titled `TC-HEALTH-02 GET /backend/v0/health through the router`: 200, JSON content type, exact body, non-empty `X-Request-Id`, with and without an `Authorization` header.
- `TestHealthNotFoundCases`, titled `TC-HEALTH-03 other methods and paths on health return 404`, table:

| Method | Path |
| --- | --- |
| POST | `/backend/v0/health` |
| PUT | `/backend/v0/health` |
| PATCH | `/backend/v0/health` |
| DELETE | `/backend/v0/health` |
| GET | `/backend/v1/health` |
| GET | `/backend/v0/health/` |
| GET | `/backend/v0/healthz` |

Each row asserts 404, JSON content type, no `Allow` header and the exact `ERR_NOT_FOUND` body.

The existing tests that use `/backend/v0/none` as an unregistered path keep working. The TK-4 not-found table already lists `POST` and `DELETE` on `/backend/v0/health` as 404 cases; if that table sits in tests that rely on the route being absent, they still hold because only `GET` is registered.

### Documentation and traceability

- `backend/design/design.md`: update the handler layout line (`health.go` exists; `hello.go`, `greeting.go` follow) and note the test pattern.
- `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-5-health-endpoint-and-unit-test.md`: add the list of automated test names per scenario and set status.
- `docs/test/`: new folder with test cases `TC-HEALTH-01..03` (one file, `TC-HEALTH-health-endpoint.md`), following AGENTS.md rule 2.
- `backend/api/openapi.yaml` and `api/README.md`: unchanged (the `/health` definition and example already match).

## Data Models

Response body:

```json
{ "status": "UP" }
```

Decision table for `/backend/v0/health` (what the router tests assert):

| Method | Path | Result |
| --- | --- | --- |
| GET | `/backend/v0/health` | 200 `{"status":"UP"}` |
| POST, PUT, PATCH, DELETE | `/backend/v0/health` | 404 `ERR_NOT_FOUND` |
| GET | `/backend/v1/health` | 404 `ERR_NOT_FOUND` |
| GET | `/backend/v0/health/`, `/backend/v0/healthz` | 404 `ERR_NOT_FOUND` |

## Error Handling

The handler has no failure path of its own. `c.JSON` can only return a write error (client gone); the handler returns it and the TK-4 Error_Handler deals with it (response already committed, so it is left unchanged). A panic is converted to 500 `ERR_INTERNAL` by Recover and the Error_Handler. No unit test forces these paths for the health handler; they are covered by the TK-4 tests.

## Testing Strategy

Property-based testing does not apply. The handler takes no input and always returns the same fixed response, so 100 generated iterations find nothing that one or two examples do not. The Correctness Properties section is therefore omitted, and the tests are example-based.

| Layer | Where | Test case | What it proves |
| --- | --- | --- | --- |
| Unit | `internal/handler/health_test.go` | TC-HEALTH-01 | Handler status, headers, exact body, with and without `Authorization` |
| Full router | `internal/server/server_test.go` | TC-HEALTH-02 | Route is registered, middleware runs, request ID added |
| Full router | `internal/server/server_test.go` | TC-HEALTH-03 | Wrong method, wrong version and near-miss paths return `ERR_NOT_FOUND` |

Assertions use testify (`require` for preconditions, `assert` for results). Tests use no network and no mocks.

Verification, run in `backend/`:

- `go test -race ./...`
- `make test` (writes `coverage.out`), then `go tool cover -func=coverage.out` to confirm `health.go` is at 100%.
- `make lint`, or `make ci` (the `api-check` step needs Node).

## Open items

None. The health body is fixed by `product.md` (`{"status":"UP"}`), so the "e.g." in the product text is settled by the backlog story.
