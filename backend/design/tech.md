# Backend: tech stack

Source of truth for the backend's technology choices. Decisions referenced are in
[docs/requirements/decisions.md](../../docs/requirements/decisions.md).

## Stack

| Area | Choice | Why |
| --- | --- | --- |
| Language | Go, latest stable (1.27+), pinned with `go` and `toolchain` in `go.mod` | Same version locally and in CI |
| Web framework | Echo v5 | Current stable major (DEC-09) |
| Dev tools | Go modules with the `tool` directive (govulncheck, mockgen) | No extra installer |
| Config | Environment variables into a typed struct (`caarlos0/env` or `os.Getenv`) | Twelve-factor; fits container platforms |
| Logging | `log/slog` with the JSON handler | Standard library, structured |
| JWT verification | One JWKS-aware JWT library behind `internal/auth` (chosen in FT-9, e.g. `lestrrat-go/jwx`) | Keeps the rest of the code IdP-agnostic |
| Unit testing | `testing`, `net/http/httptest`, testify | Full router in-process |
| Mocks | `go.uber.org/mock` via `go tool mockgen`, only for real interfaces | Avoid over-mocking |
| Lint and static analysis | golangci-lint v2 | One tool, one config |
| Formatting | gofumpt and goimports (through golangci-lint) | Stricter than plain gofmt |
| Line endings and indentation | `.gitattributes` (LF), `.editorconfig` (tabs shown as 2 columns) | REQ-CON-07 |
| Vulnerability scan | govulncheck | Official, low noise |
| API contract | OpenAPI 3.1 in `api/openapi.yaml`, Markdown in `api/README.md` (generated) | DEC-12 |
| Build | `CGO_ENABLED=0` static binary, multi-stage Docker, `gcr.io/distroless/static:nonroot` | Small image, few CVEs |
| Task runner | Makefile | Same commands locally and in CI |
| CI | GitHub Actions: `backend-pr`, `backend-build` | REQ-DEL-04, 06, 07 |
| Registry | `ghcr.io/vietvuh/hello-software-testing/be` | REQ-DEL-02 |

## Configuration

| Variable | Default | Purpose |
| --- | --- | --- |
| `PORT` | `8000` | Listen port |
| `APP_NAME` | to decide (OQ-06) | Name in the `/hello` message |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:3000` | Frontend origin(s) |
| `AUTH0_DOMAIN` | — | Auth0 tenant; issuer and JWKS URL derive from it |
| `AUTH0_AUDIENCE` | — | API identifier the access token must target |
| `LOG_LEVEL` | `info` | `debug`, `info`, `warn`, `error` |

Placeholders only in `.env.example`; real values in an untracked `.env` or CI secrets.

## Commands

| Command | Does |
| --- | --- |
| `make fmt` | Format (gofumpt, goimports) |
| `make lint` | golangci-lint |
| `make test` | `go test -race -coverprofile=coverage.out ./...` |
| `make vuln` | govulncheck |
| `make tidy` | `go mod tidy -diff` (fails if go.mod/go.sum are untidy) |
| `make build` | Static binary to `bin/backend` |
| `make ci` | tidy, lint, test, vuln, build |
| `make api-lint` / `make api-docs` | Lint the OpenAPI spec / regenerate `api/README.md` |
| `make docker-build` | Build the image locally |

## CI pipeline

`backend-pr` (pull requests to `main`, required check, always reports): tidy → format check →
lint → test (race, coverage) → govulncheck → build → OpenAPI lint and Markdown-in-sync check.
`backend-build` (push to `main`, `backend/**`): build and push the image with SHA and
`latest` tags. Details: TK-8, TK-10.
