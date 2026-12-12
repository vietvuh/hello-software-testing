# Design Document

## Overview

TK-4 gives the backend one error format and one place that produces it. Two pieces:

- `internal/apierror`: the `Error` type (HTTP status, code, message), the code constants and one constructor per code.
- `internal/server/errorhandler.go`: a custom Echo `HTTPErrorHandler`, installed in `server.New`.

The handler applies these rules, in order:

1. Response already committed: do nothing.
2. Error is (or wraps) an `*apierror.Error`: write its status and body.
3. Request path is not a Backend_Path: delegate to Echo's `DefaultHTTPErrorHandler(false)` (plain 404, REQ-APP-09 scope).
4. Echo status is 404 or 405: write `apierror.NotFound()`.
5. Anything else: log the error, write `apierror.Internal()`.

Echo v5.4.7 facts used (checked in the module source): `HTTPErrorHandler` has the signature `func(c *echo.Context, err error)`; `echo.StatusCode(err)` reads the status through the `HTTPStatusCoder` interface; `echo.UnwrapResponse(c.Response())` exposes `Committed`; `echo.ErrNotFound` and `echo.ErrMethodNotAllowed` are the router errors for 404 and 405.

### Design decisions

| Decision | Choice | Reason |
| --- | --- | --- |
| How handlers signal an error | Return `*apierror.Error` | FT-9 middleware returns `apierror.TokenRequired()` and needs no extra code |
| Match for 404 and 405 | `echo.StatusCode(err)` instead of comparing sentinel errors | Also covers wrapped errors |
| Outside `/backend/*` | Delegate to Echo default | REQ-APP-09 leaves these paths out of scope |
| `ERR_INTERNAL` | Fourth code, not in the public contract | The story requires a shared-body 500; `product.md` defines no code for it |
| Other Echo HTTP errors (for example 400) | Mapped to 500 `ERR_INTERNAL` | No route reads a body or parameters yet; revisit when one does |
| `Allow` header on mapped 405 | Removed | Echo sets it on 405; keeping it contradicts the 404 |
| Prefix test | `path == "/backend"` or `strings.HasPrefix(path, "/backend/")` | `/backendx` is not a Backend_Path |

## Architecture

```mermaid
flowchart TD
    A[Echo router or handler returns error] --> B{Response committed?}
    B -- yes --> Z[Leave response unchanged]
    B -- no --> C{errors.As *apierror.Error?}
    C -- yes --> W[Write status and Error_Body]
    C -- no --> D{Backend_Path?}
    D -- no --> E[Echo DefaultHTTPErrorHandler]
    D -- yes --> F{echo.StatusCode is 404 or 405?}
    F -- yes --> G[Write apierror.NotFound]
    F -- no --> H[Log error, write apierror.Internal]
```

Request flow for the panic scenario: `middleware.Recover` converts the panic into an error and returns it up the chain; the request logger middleware sees it; `Echo` calls the Error_Handler, which logs the error and writes `ERR_INTERNAL`.

## Components and Interfaces

### `internal/apierror/apierror.go`

```go
const (
	CodeNotFound      = "ERR_NOT_FOUND"
	CodeIllegalToken  = "ERR_ILLEGAL_TOKEN"
	CodeTokenRequired = "ERR_TOKEN_REQUIRED"
	CodeInternal      = "ERR_INTERNAL"
)

// Error is the shared error: it is a Go error and the JSON body.
type Error struct {
	Status  int    `json:"-"`
	Code    string `json:"error-code"`
	Message string `json:"error-message"`
}

func (e *Error) Error() string   { return e.Code + ": " + e.Message }
func (e *Error) StatusCode() int { return e.Status }

func NotFound() *Error      // 404, ERR_NOT_FOUND, "Page not Found"
func IllegalToken() *Error  // 401, ERR_ILLEGAL_TOKEN, "Token is illegal"
func TokenRequired() *Error // 401, ERR_TOKEN_REQUIRED, "Token is missing"
func Internal() *Error      // 500, ERR_INTERNAL, "Internal server error"
```

`StatusCode()` satisfies `echo.HTTPStatusCoder`, so the request logger reports the right status. `apierror` imports nothing from Echo, so it stays independent of the web framework.

`doc.go` is deleted; its package comment moves to `apierror.go`.

### `internal/server/errorhandler.go`

```go
// newErrorHandler returns the HTTPErrorHandler installed by New.
func newErrorHandler(logger *slog.Logger) echo.HTTPErrorHandler

func isBackendPath(p string) bool
```

Behaviour of the returned function:

- Committed check: `if r, _ := echo.UnwrapResponse(c.Response()); r != nil && r.Committed { return }`.
- `writeError(c, *apierror.Error)`: `c.JSON(e.Status, e)`. `c.JSON` sets `Content-Type: application/json`. Before writing, `c.Response().Header().Del("Allow")`.
- Logging for the 500 branch: `logger.LogAttrs(ctx, slog.LevelError, "unhandled error", slog.String("error", err.Error()), slog.String("method", ...), slog.String("path", ...), slog.String("request_id", ...))`. Request headers are never added, so the `Authorization` value cannot reach the log.
- If `c.JSON` itself fails, the failure is logged and nothing more is written.

### `internal/server/server.go`

`New` sets `e.HTTPErrorHandler = newErrorHandler(logger)` in place of the TK-4 placeholder comment. Middleware order is unchanged.

### Documentation

`backend/design/design.md` gets a short "Error model" section (type, four codes, handler rules). `backend/api/openapi.yaml` is not changed: `cmd/apidocs/contract_test.go` pins the contract to three codes, and `ERR_INTERNAL` stays outside it (see Open items).

## Data Models

Error_Body as JSON:

```json
{ "error-code": "ERR_NOT_FOUND", "error-message": "Page not Found" }
```

| Constructor | Status | Code | Message |
| --- | --- | --- | --- |
| `NotFound` | 404 | `ERR_NOT_FOUND` | `Page not Found` |
| `IllegalToken` | 401 | `ERR_ILLEGAL_TOKEN` | `Token is illegal` |
| `TokenRequired` | 401 | `ERR_TOKEN_REQUIRED` | `Token is missing` |
| `Internal` | 500 | `ERR_INTERNAL` | `Internal server error` |

Decision table for the not-found rule (what `server_test.go` asserts):

| Path | Route exists for path | Method registered | Result |
| --- | --- | --- | --- |
| Backend_Path | yes | yes | handler response |
| Backend_Path | yes | no | 404 `ERR_NOT_FOUND` (not 405) |
| Backend_Path | no | n/a | 404 `ERR_NOT_FOUND` |
| Not a Backend_Path | no | n/a | Echo default 404 |

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid executions of a system-essentially, a formal statement about what the system should do. Properties serve as the bridge between human-readable specifications and machine-verifiable correctness guarantees.*

### Property 1: Error body shape and round trip

For all strings `code` and `message` and any status, marshalling an `apierror.Error` to JSON produces an object with exactly the keys `error-code` and `error-message`, and unmarshalling that JSON back yields the same `code` and `message`.

**Validates: Requirements 1.2, 1.5**

### Property 2: Unmatched requests under /backend return ERR_NOT_FOUND

For all Backend_Paths and all HTTP methods where the pair is not a Registered_Route, the Backend responds with status 404, `Content-Type` `application/json`, no `Allow` header and the body `{"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}`.

**Validates: Requirements 2.1, 2.5, 2.6, 2.7**

### Property 3: Api_Error values are rendered as carried

For all `apierror.Error` values with a status between 400 and 599, returned directly or wrapped with `fmt.Errorf("...: %w", err)` from a handler on a Backend_Path, the Backend responds with that status and a body whose `error-code` and `error-message` equal the carried values.

**Validates: Requirements 4.1, 4.2**

### Property 4: Internal errors do not leak details

For all non-empty error texts, when a handler on a Backend_Path returns a plain error with that text, the Backend responds with status 500 and the `ERR_INTERNAL` body, and the response body does not contain the error text.

**Validates: Requirements 5.2, 5.3**

### Property 5: Paths outside /backend keep the default 404

For all paths that are not Backend_Paths and match no route, the Backend responds with status 404 and a body that has no `error-code` field.

**Validates: Requirements 6.1, 6.2**

## Error Handling

| Situation | Status | Body |
| --- | --- | --- |
| Echo 404 or 405 on a Backend_Path | 404 | `ERR_NOT_FOUND` |
| Handler returns `*apierror.Error` (possibly wrapped) | its own | its own |
| Panic, or any other error on a Backend_Path | 500 | `ERR_INTERNAL`, error logged |
| Echo 404 or 405 outside Backend_Paths | per Echo default | Echo default |
| Response already committed | unchanged | unchanged |
| `c.JSON` fails while writing the error | as already written | failure logged |

A property generator can produce a path that happens to match a registered route (for example `/backend/v0/health` with GET). Property 2 filters those pairs out with the same registered-route list that `registerRoutes` uses.

## Testing Strategy

Layer: unit tests, table-driven, in `internal/apierror/apierror_test.go` and `internal/server/errorhandler_test.go` (plus the existing `server_test.go`). Tests run the full router with `httptest.NewRecorder()` and `e.ServeHTTP`, so routing, middleware and the Error_Handler all execute. The real Echo router and `middleware.Recover` are used; nothing is mocked.

Example-based tests (names carry the story scenario so the chain stays visible):

- Constructors: four rows, exact status, code and message (Req 1.3, 1.4).
- Not-found table from the story: `GET /backend/v0/nope`, `GET /backend/v1/health`, `POST /backend/v0/health`, `DELETE /backend/v0/health`, `/backend`, `/backend/` (Req 2.2 to 2.7). Each asserts 404, body, `Content-Type`.
- Test routes registered on the test server: a 200 route (Req 3.1), a route that writes then returns an error (Req 3.2), routes returning `TokenRequired()` and `IllegalToken()` (Req 4.3, 4.4), a panicking route with a marker string (Req 5.1).
- Log capture with a `bytes.Buffer` slog handler: the 500 log contains the error text and not the marker `Authorization` value (Req 5.4, 5.5).
- `GET /backendx/anything` returns Echo's default 404 (Req 6.1 edge).
- The existing `cmd/apidocs` contract test still passes (Req 7.3).
- `server.New` installs the handler: every not-found test goes through `New` (Req 7.1).

Property-based tests: use the standard library `testing/quick`, with `quick.Config{MaxCount: 100}` and custom `Values` generators where the default would produce unusable paths or methods. No new dependency (the project keeps dependencies few). Each property is one test, tagged with a comment:

`// Feature: tk-4-error-model-not-found, Property N: <property text>`

| Property | Test | Generator |
| --- | --- | --- |
| 1 | `TestPropertyErrorBodyRoundTrip` | arbitrary strings |
| 2 | `TestPropertyUnmatchedBackendIsNotFound` | path suffix of safe URL characters under `/backend/` plus method from a fixed list, minus registered pairs |
| 3 | `TestPropertyAPIErrorRendered` | code and message strings, status in 400..599, wrapped or not |
| 4 | `TestPropertyInternalErrorDoesNotLeak` | non-empty error text built from a marker prefix plus random characters |
| 5 | `TestPropertyOutsideBackendDefault404` | paths not starting with `/backend` |

Automated tests name the story scenario in the test title, for example `TC-ERR-01 not found under /backend`, and the TK-4 document lists them (Req 7.4).

Verification commands, run in `backend/`: `make test`, `make lint`, `make api-check` (needs Node), or `make ci`.

## Open items

1. `ERR_INTERNAL` is not in `product.md` or the OpenAPI contract. The story demands a shared-body 500, so this design adds the code. If the contract should list it, update `product.md` and `openapi.yaml` and the contract test first (a separate, documented change).
2. Echo errors other than 404 and 405 (for example 400) become 500. This is acceptable while no route parses input; revisit with the first route that does.
