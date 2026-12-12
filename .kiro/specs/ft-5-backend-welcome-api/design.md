# Design Document

## Overview

A small handler that holds the application name, one new route, and a default in the
configuration. CORS, `OPTIONS` and not-found handling need no new code.

```text
config.Load ── AppName (default) ──▶ handler.New(appName) ──▶ server.New ── GET /backend/v0/hello
```

## Backend (TK-52)

| File | Change |
| --- | --- |
| `internal/config/config.go` | `defaultAppName = "Hello Software Testing"`, used when the trimmed value is empty |
| `internal/handler/handlers.go` | New `Handlers` struct and `New(appName)`, as [design.md](../../../backend/design/design.md) planned |
| `internal/handler/hello.go` | `func (h *Handlers) Hello(c *echo.Context) error` |
| `internal/server/routes.go` | `v0.GET("/hello", h.Hello)` |
| `internal/server/server.go` | `New(h *handler.Handlers, allowedOrigins, logger)` |
| `cmd/backend/main.go` | Build the handlers from the config and pass them in |

```go
type helloResponse struct {
	Message string `json:"message"`
}

// Hello returns the welcome message. GET /backend/v0/hello, public.
func (h *Handlers) Hello(c *echo.Context) error {
	return c.JSON(http.StatusOK, helloResponse{Message: "Welcome to " + h.appName})
}
```

- `Health` stays a plain function: it has no dependencies.
- The default lives in `config`, the one place that reads settings, so the handler always gets
  a usable name.
- Changing `server.New` touches the existing server tests that call it (mechanical).

### Unit tests

| Test | Covers |
| --- | --- |
| `handler/hello_test.go` | Status, content type, exact body; a name with special characters |
| `config/config_test.go` | Default for unset, empty and blank; existing rows now expect the default |
| `server/server_test.go` | Through the router: `GET`, the wrong methods, `OPTIONS`, both origins |

The property test for unknown paths already excludes `/backend/v0/hello`.

### Documents

`openapi.yaml`: say in the operation description that the name defaults to
`Hello Software Testing`, then `make api-docs`. Update `backend/design/design.md` (route
registration and layout), `backend/README.md` and `.env.example` comments.

## Functional tests (TK-53)

```text
tests/api/public/hello.spec.ts          TC-HELLO-01 to 09
src/api/clients/hello.client.ts         get(), with optional headers and params
src/fixtures/second-backend.fixture.ts  startBackend(env) for any settings
```

The fixture changes from "one backend with two origins" to a helper:

| Fixture | Scope | Does |
| --- | --- | --- |
| `backendBinary` | worker | Builds `./cmd/backend` once, or `null` without Go |
| `startBackend(env)` | test | Starts the binary on a free port with `env`, returns the base URL, stops it after the test |

It removes `APP_NAME` and `CORS_ALLOWED_ORIGINS` from the inherited environment before
applying `env`, so "not set" really is not set. The working directory stays a temporary
folder, so `backend/.env` is not read. TC-CORS-05 calls `startBackend` with its two origins.

| Case | Tests | Backend |
| --- | --- | --- |
| TC-HELLO-01, 05 | 1 + 4 | running |
| TC-HELLO-02, 03, 04 | 1 + 3 + 1 | second |
| TC-HELLO-06, 07 | 5 + 2 | running |
| TC-HELLO-08, 09 | 2 + 4 | running |

That is 23 new tests.

## Verification

- `make ci` in `backend/`.
- The running backend on port 8000 is the Compose image, built before this change. To leave
  your containers alone, start the new code on another port and run the tests with
  `API_BASE_URL`. Rebuilding Compose (`docker compose up --build`) is your call.
- `npm run check`, `npm run test:api:public` and a `--repeat-each=5` run.
- Change the welcome text in a temporary copy of `backend/`: TC-HELLO-01 or 02 must fail.

## Delivery

`AGENTS.md` asks for one task per pull request. TK-52 is done first and can be merged alone;
TK-53 depends on it.
