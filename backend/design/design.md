# Backend: design and layout

## Project layout

```text
backend/
├── README.md                  introduction and links
├── design/                    product.md, tech.md, design.md (this folder)
├── cmd/
│   └── backend/
│       └── main.go            load config, wire validator → handlers → server, graceful shutdown
├── internal/
│   ├── config/config.go       env → struct (PORT, APP_NAME, CORS, Auth0 settings)
│   ├── server/
│   │   ├── server.go          echo.New(), middleware, HTTPErrorHandler
│   │   ├── routes.go          all /backend/v0 routes in one place
│   │   └── server_test.go     full-router tests: 200 / 401 / 404 cases
│   ├── handler/               hello.go, greeting.go, health.go + *_test.go
│   ├── auth/
│   │   ├── middleware.go      Bearer → validate → put User in context
│   │   ├── validator.go       Validator interface + Auth0 JWT implementation
│   │   └── middleware_test.go fake JWKS + test-signed tokens
│   └── apierror/apierror.go   {error-code, error-message} + constants
├── api/
│   ├── openapi.yaml           API contract (OpenAPI 3.1)
│   └── README.md              generated Markdown version of the spec
├── deploy/k8s/                FUTURE (DEC-13), not built now
├── Dockerfile
├── Makefile
├── .golangci.yml
├── .editorconfig
├── .env.example
├── go.mod
└── go.sum
```

`.gitattributes` (`* text=auto eol=lf`) lives at the repo root.

## Package roles

| Package | Owns | Must not |
| --- | --- | --- |
| `cmd/backend` | Wiring and lifecycle | Contain business logic |
| `internal/config` | Reading and validating env vars | Read env anywhere else |
| `internal/server` | Echo setup, middleware, routes, error handler | Know JWT details |
| `internal/handler` | HTTP handlers, one file per endpoint | Parse tokens or build error bodies by hand |
| `internal/auth` | Token extraction and verification, `User` in context | Leak IdP types to handlers |
| `internal/apierror` | Error body type and codes | — |

## Design rules

- **`internal/`, not `pkg/`**: nothing is meant to be imported by other modules.
- **Flat packages by role**: no hexagonal or clean-architecture layers for three endpoints.
  Add `service/` only when real business logic appears.
- **Handlers depend on interfaces**: `greeting` reads a `User` from the context, not raw JWT
  claims, so changing the IdP only touches `internal/auth`.
- **One place for errors**: every error body comes from `apierror`. The custom
  `HTTPErrorHandler` maps Echo's 404 **and 405** under `/backend/*` to
  `404 ERR_NOT_FOUND` (Echo returns 405 for a wrong method by default).
- **No globals**: `main.go` wires everything explicitly.
- **Graceful shutdown**: `signal.NotifyContext` and `e.Shutdown(ctx)`.

## Route registration

```go
func registerRoutes(e *echo.Echo, h *handler.Handlers, requireJWT echo.MiddlewareFunc) {
	v0 := e.Group("/backend/v0")
	v0.GET("/hello", h.Hello)
	v0.GET("/health", h.Health)
	v0.GET("/greeting", h.Greeting, requireJWT)
}
```

## Authentication flow (private routes)

1. `auth` middleware reads `Authorization`. Missing or empty bearer → `401 ERR_TOKEN_REQUIRED`.
2. Validator verifies the JWT: RS256 signature with Auth0 JWKS (cached, refreshed on
   unknown `kid`), `iss`, `aud`, `exp`/`nbf` with small clock skew. Any failure →
   `401 ERR_ILLEGAL_TOKEN`.
3. On success a `User{Sub, Name}` goes into the request context (name from the namespaced
   custom claim, fallback `sub`).

## Testing approach

- Table-driven tests for every status code and error body.
- `httptest.NewRecorder()` with `e.ServeHTTP(rec, req)`, so routing, middleware and the
  error handler all run.
- JWT tests generate an RSA key, serve a fake JWKS from an `httptest.Server`, and sign tokens
  for valid, expired, wrong-signature, wrong-issuer, wrong-audience and missing cases. The
  real Auth0 is never called in unit tests.
- Run with `-race` and collect coverage in CI.

## Config files

`.golangci.yml` (v2 linters: govet, staticcheck, errcheck, ineffassign, unused, errorlint,
bodyclose, noctx, contextcheck, gosec, revive, misspell; formatters: gofumpt, goimports) and
`.editorconfig` follow the original design input, which has the full file contents:
[docs/references/backend-techstack-and-layout.md](../../docs/references/backend-techstack-and-layout.md) §7.
