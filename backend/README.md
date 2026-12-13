# Backend

The backend service of the `hello-software-testing` example app: a small Go + Echo REST API
under `/backend/v0`, with public endpoints and one endpoint protected by Auth0-issued JWTs.

> Status: work in progress under
> [FT-1](../docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md)
> and [FT-9](../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md).
> The `/hello`, `/health` and `/greeting` endpoints, token verification, the OpenAPI spec and
> the Docker image build work. `/greeting` answers `{"message": "Hello <name>"}` with the
> token's `full-name` claim.

## Start here

| Document | What it covers |
| --- | --- |
| [design/product.md](design/product.md) | What the backend does as a service: responsibilities, consumers, dependencies, API overview |
| [design/tech.md](design/tech.md) | Tech stack, tools, configuration, commands, CI pipeline |
| [design/design.md](design/design.md) | Project layout, package roles, design rules, error handling, auth, testing |
| [api/README.md](api/README.md) | Readable API spec, generated from [api/openapi.yaml](api/openapi.yaml) (TK-2); `make api-check` fails when it is stale |

`backend/design/` is the **source of truth** for the backend. When the backend changes, update
these files in the same pull request.

## API at a glance

| Endpoint | Access | Success | Errors |
| --- | --- | --- | --- |
| `GET /backend/v0/hello` | Public | `200 {"message": "Welcome to <APP_NAME>"}` | — |
| `GET /backend/v0/health` | Public | `200 {"status": "UP"}` | — |
| `GET /backend/v0/greeting` | Bearer JWT (Auth0) | `200 {"message": "Hello <full-name>"}` | `401 ERR_TOKEN_REQUIRED`, `401 ERR_ILLEGAL_TOKEN` |
| Any other path or method under `/backend/*` | — | — | `404 ERR_NOT_FOUND` |

Exact contracts: [.kiro/steering/product.md](../.kiro/steering/product.md) and the OpenAPI spec.

## Build and run locally

### Prerequisites

| Tool | Version | Needed for |
| --- | --- | --- |
| Go | 1.25 or newer to start; `go.mod` pins 1.27.5 and Go downloads it automatically (`GOTOOLCHAIN=auto`, the default) | Build, run, test |
| GNU Make | any recent | `make` targets (on Windows use WSL or Git Bash, or run the plain commands below) |
| Docker | recent Docker Desktop or Engine | Container build and run |
| curl | any | Trying the API |
| Node.js with `npx` | any current LTS | `make api-lint` and `make api-check` (runs Redocly CLI 2.90.0 through `npx`; the first run downloads it) |

govulncheck and mockgen need no install: they run through `go tool`. golangci-lint v2.15.0
needs no install either: the Makefile runs it with `go run` at the pinned version (the first
run downloads it, which takes a minute).

### 1. Configure

```bash
cd backend
cp .env.example .env
```

Edit `.env`:

| Variable | Example | Notes |
| --- | --- | --- |
| `PORT` | `8000` | Optional, default 8000 |
| `APP_NAME` | `Hello Testing` | Shown in the `/hello` message; unset or blank gives `Hello Software Testing` |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | The frontend origin(s), comma separated, each `scheme://host[:port]`; no `*` or trailing slash |
| `AUTH0_DOMAIN` | `your-tenant.us.auth0.com` | **Required.** Host name only, from your Auth0 tenant ([setup guide](../docs/references/Auth0-Getting-Started.md)) |
| `AUTH0_AUDIENCE` | `https://hello-software-testing-api` | **Required.** The identifier of your Auth0 API |
| `LOG_LEVEL` | `info` | Optional |

The backend reads `.env` from the directory it is started in, so start it from `backend/`. A
variable already set in the environment wins over the file, and the file is optional.

`.env` is git-ignored. Never commit real values.

The backend does not start without the two Auth0 settings. The placeholders from
`.env.example` are enough for the public endpoints: Auth0 is contacted only when a token
arrives.

### 2. Check, test and build

```bash
make ci          # tidy check, lint, unit tests (race + coverage), govulncheck, build
```

Or step by step:

| Make target | Plain command |
| --- | --- |
| `make tidy` | `go mod tidy -diff` |
| `make fmt` | `go run github.com/golangci/golangci-lint/v2/cmd/golangci-lint@v2.15.0 fmt` |
| `make lint` | `go run github.com/golangci/golangci-lint/v2/cmd/golangci-lint@v2.15.0 run` |
| `make test` | `go test -race -coverprofile=coverage.out ./...` |
| `make vuln` | `go tool govulncheck ./...` |
| `make build` | `CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o bin/backend ./cmd/backend` |
| `make api-lint` | `npx --yes @redocly/cli@2.90.0 lint --config api/redocly.yaml api/openapi.yaml` |
| `make api-docs` | `go run ./cmd/apidocs -in api/openapi.yaml -out api/README.md` |
| `make api-check` | `api-lint`, then compare `api/README.md` with regenerated output |

See test coverage: `go tool cover -html=coverage.out`.

### 3. Run with Go

```bash
go run ./cmd/backend         # or ./bin/backend after make build
```

The server listens on `http://localhost:8000`. Stop it with Ctrl+C (graceful shutdown).

### 4. Run with Docker

```bash
make docker-build                         # builds hello-be:latest
docker run --rm -p 8000:8000 --env-file .env hello-be
```

Plain equivalent of the build: `docker build -t hello-be:latest .`

#### Build with a chosen tag

```bash
make docker-build IMAGE_TAG=v1.2.3        # default tag is latest
docker build -t hello-be:v1.2.3 .         # plain equivalent, from backend/
make docker-build IMAGE_TAG=$(git rev-parse --short HEAD)
docker run --rm -p 8000:8000 --env-file .env hello-be:v1.2.3
make docker-build IMAGE_NAME=ghcr.io/vietvuh/hello-software-testing/be IMAGE_TAG=$(git rev-parse --short HEAD)
```

A tag may hold letters, digits, `_`, `.` and `-`, has at most 128 characters and must not
start with `.` or `-`. An invalid tag stops `make docker-build` before Docker runs.
`IMAGE_NAME` defaults to `hello-be`.

Or run the published image:

```bash
docker run --rm -p 8000:8000 --env-file .env ghcr.io/vietvuh/hello-software-testing/be:latest
```

To run the frontend and backend together, use Docker Compose from the repo root (EP-3, FT-6).

### 5. Try the API

```bash
curl -i http://localhost:8000/backend/v0/health
# 200 {"status":"UP"}

curl -i http://localhost:8000/backend/v0/hello
# 200 {"message":"Welcome to Hello Testing"}

curl -i http://localhost:8000/backend/v0/greeting
# 401 {"error-code":"ERR_TOKEN_REQUIRED","error-message":"Token is missing"}

curl -i -H "Authorization: Bearer not-a-jwt" http://localhost:8000/backend/v0/greeting
# 401 {"error-code":"ERR_ILLEGAL_TOKEN","error-message":"Token is illegal"}

curl -i -X POST http://localhost:8000/backend/v0/hello
# 404 {"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}
```

With a real token: get an access token for your Auth0 API (for a test user, see the
[Auth0 guide](../docs/references/Auth0-Getting-Started.md) §4), then:

```bash
curl -i -H "Authorization: Bearer $ACCESS_TOKEN" http://localhost:8000/backend/v0/greeting
# 200 {"message":"Hello Vu Hoang Viet"}  (the full-name claim of your token)
```

### Troubleshooting

| Symptom | Likely cause |
| --- | --- |
| Exits at start with a config error | A variable is invalid, in the environment or in `.env`; the message names it, or says `.env` cannot be read or parsed |
| `bind: address already in use` | Port 8000 is taken; set `PORT` or stop the other process |
| `/greeting` always `ERR_ILLEGAL_TOKEN` | `AUTH0_DOMAIN` or `AUTH0_AUDIENCE` does not match the token's `iss` / `aud`, the token expired, or an ID token was sent instead of the access token |
| Log line `fetch signing keys failed` | The backend cannot reach the JWKS URL in the line: check `AUTH0_DOMAIN` and the network |
| `AUTH0_DOMAIN is required` | Add both Auth0 settings to `.env` (step 1) |
| Browser call blocked by CORS | `CORS_ALLOWED_ORIGINS` does not include the frontend origin |

## Related

- Project rules for humans and AI agents: [AGENTS.md](../AGENTS.md)
- Project-wide steering: [.kiro/steering/](../.kiro/steering/) (`product.md`, `tech.md`,
  `design.md`, `backend.md`)
- Requirements: [docs/requirements/](../docs/requirements/README.md)
- Backlog: [EP-1 FT-1](../docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md),
  [EP-4 FT-9 JWT verification](../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md)
- Original design input: [docs/references/backend-techstack-and-layout.md](../docs/references/backend-techstack-and-layout.md)
- Auth0 guide: [docs/references/Auth0-Getting-Started.md](../docs/references/Auth0-Getting-Started.md)
