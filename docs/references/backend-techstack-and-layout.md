# Backend Tech Stack & Project Layout

> Original design input for FT-1. The maintained version is in
> [backend/design/](../../backend/design/) (`product.md`, `tech.md`, `design.md`).

> Go + Echo backend exposing public and JWT-protected APIs under `/backend/*`.

## 1. Scope

| Endpoint | Access | Success | Errors |
|---|---|---|---|
| `GET /backend/v0/hello` | Public | `200 {"message": "Welcome to <APP_NAME>"}` | – |
| `GET /backend/v0/health` | Public | `200` | – |
| `GET /backend/v0/greeting` | Bearer JWT | `200 {"message": "Hello <name-from-JWT>"}` | `401 ERR_TOKEN_REQUIRED` (missing), `401 ERR_ILLEGAL_TOKEN` (invalid) |
| Any other path / method under `/backend/*` | – | – | `404 ERR_NOT_FOUND` |

Error body format:

```json
{ "error-code": "ERR_NOT_FOUND", "error-message": "Page not Found" }
```

## 2. Tech Stack

| Area | Choice | Rationale |
|---|---|---|
| Language | Go (latest stable), pinned via `go` + `toolchain` in `go.mod` | Same version everywhere |
| Web framework | Echo v5 | Current stable major |
| Package management | Go modules + `tool` directive for dev tools | Built-in, no extra tooling |
| Config | Environment variables (`caarlos0/env` or `os.Getenv`) | Fits Kubernetes ConfigMaps and Secrets |
| Logging | `log/slog` (JSON handler) | Standard library, structured |
| JWT validation | One library behind the `internal/auth` package | Keeps the rest of the code IdP-agnostic |
| Unit testing | `testing` + `net/http/httptest` + testify | Exercises the full router in-process |
| Mocks (when needed) | `go.uber.org/mock` via `go tool mockgen` | Only for real interfaces |
| Lint / static analysis | golangci-lint v2 | Single tool, single config |
| Formatting | gofumpt + goimports (via golangci-lint) | Stricter than plain gofmt |
| EoL / indentation | `.gitattributes` (LF) + `.editorconfig` (tab width 2) | Meets the Unix EoL and 2-column rule |
| Vulnerability scan | govulncheck | Official, low noise |
| Build | `CGO_ENABLED=0` static binary, multi-stage Docker, distroless `static:nonroot` | Small image, few CVEs |
| Task runner | Makefile | Same commands locally and in CI |
| CI | GitHub Actions: tidy → fmt → lint → test → vuln → build | Fails fast |

### Note on gofmt and "2 spaces"

gofmt **always indents with tabs**, and this cannot be configured. To meet the requirement:

- **Unix EoL:** gofmt already writes LF. `.gitattributes` stops CRLF from coming in on Windows.
- **2 spaces:** keep tabs in the files and set `tab_width = 2` in `.editorconfig`, so every editor shows a tab as 2 columns.

## 3. Project Layout

```
backend/
├── cmd/
│   └── backend/
│       └── main.go            # load config, build server, graceful shutdown
├── internal/
│   ├── config/
│   │   └── config.go          # env → struct (APP_NAME, PORT, auth settings)
│   ├── server/
│   │   ├── server.go          # echo.New(), middleware, HTTPErrorHandler
│   │   ├── routes.go          # all /backend/v0 routes in one place
│   │   └── server_test.go     # full-router tests: 200 / 401 / 404 cases
│   ├── handler/
│   │   ├── hello.go           # public
│   │   ├── greeting.go        # private, reads user from context
│   │   ├── health.go          # public
│   │   └── *_test.go
│   ├── auth/
│   │   ├── middleware.go      # Bearer → validate → put user in context
│   │   ├── validator.go       # interface + JWT implementation
│   │   └── middleware_test.go # fake JWKS + test-signed tokens
│   └── apierror/
│       └── apierror.go        # {error-code, error-message} + constants
├── api/
│   ├── openapi.yaml           # API contract (OpenAPI 3.1)
│   └── README.md              # readable Markdown version, generated from openapi.yaml
├── deploy/
│   └── k8s/                   # FUTURE, not in scope now: Deployment, Service, probes (or Helm chart)
├── Dockerfile
├── Makefile
├── .golangci.yml
├── .editorconfig
├── .gitattributes
├── go.mod
└── go.sum
```

> **Scope note:** `deploy/k8s/` is part of the target design for a future environment. It is
> out of scope for now; the only environment is local Docker Compose (EP-3, REQ-DEL-11).

## 4. Design Rules

- **Use `internal/`, not `pkg/`.** Nothing is meant to be imported by other modules.
- **Packages by role, kept flat.** No hexagonal or clean-architecture layers for three endpoints. Add `service/` only when real business logic appears.
- **Handlers depend on interfaces.** `greeting` reads a `User` from the context, not raw JWT claims, so changing the IdP only touches `internal/auth`.
- **Errors are handled in one place.** All error bodies come from `apierror`. The 404/405 → `ERR_NOT_FOUND` mapping lives in the custom `HTTPErrorHandler`, scoped to `/backend/*`. Echo returns 405 for a wrong method by default, so this mapping is required.
- **Tests sit next to the code.** `server_test.go` runs requests through the full router and is the main safety net.
- **No globals.** `main.go` wires config → validator → handlers → server explicitly.
- **Graceful shutdown** with `signal.NotifyContext` and `e.Shutdown(ctx)`.

## 5. Route Registration

```go
func registerRoutes(e *echo.Echo, h *handler.Handlers, requireJWT echo.MiddlewareFunc) {
	v0 := e.Group("/backend/v0")
	v0.GET("/hello", h.Hello)
	v0.GET("/health", h.Health)
	v0.GET("/greeting", h.Greeting, requireJWT)
}
```

## 6. Makefile

```make
.PHONY: fmt lint test vuln tidy build ci

fmt:
	golangci-lint fmt

lint:
	golangci-lint run

test:
	go test -race -coverprofile=coverage.out ./...

vuln:
	go tool govulncheck ./...

tidy:
	go mod tidy -diff

build:
	CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o bin/backend ./cmd/backend

ci: tidy lint test vuln build
```

## 7. Config Files

### `.golangci.yml`

```yaml
version: "2"
linters:
  enable:
    - govet
    - staticcheck
    - errcheck
    - ineffassign
    - unused
    - errorlint
    - bodyclose
    - noctx
    - contextcheck
    - gosec
    - revive
    - misspell
formatters:
  enable:
    - gofumpt
    - goimports
```

### `.editorconfig`

```ini
root = true

[*]
end_of_line = lf
insert_final_newline = true
charset = utf-8

[*.go]
indent_style = tab
indent_size = 2
tab_width = 2

[Makefile]
indent_style = tab

[*.{yml,yaml,json,md}]
indent_style = space
indent_size = 2
```

### `.gitattributes`

```gitattributes
* text=auto eol=lf
```

## 8. Testing Approach

- Table-driven tests for every status code and error body.
- Use `httptest.NewRecorder()` with `e.ServeHTTP(rec, req)` so routing, middleware and the error handler all run.
- JWT tests: create an RSA key in the test, serve a fake JWKS from an `httptest.Server`, and sign tokens for the valid, expired, wrong-signature, wrong-issuer, wrong-audience and missing cases. The real IdP is never called.
- Run with `-race` and collect coverage in CI.
