# Backend

The backend service of the `hello-software-testing` example app: a small Go + Echo REST API
under `/backend/v0`, with public endpoints and one endpoint protected by Auth0-issued JWTs.

> Status: design. The code is built by [FT-1](../docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md)
> (tasks TK-1 to TK-10). Until then, this folder holds the design only.

## Start here

| Document | What it covers |
| --- | --- |
| [design/product.md](design/product.md) | What the backend does as a service: responsibilities, consumers, dependencies, API overview |
| [design/tech.md](design/tech.md) | Tech stack, tools, configuration, commands, CI pipeline |
| [design/design.md](design/design.md) | Project layout, package roles, design rules, error handling, auth, testing |
| [api/README.md](api/README.md) | Readable API spec, generated from [api/openapi.yaml](api/openapi.yaml) (created by TK-2) |

`backend/design/` is the **source of truth** for the backend. When the backend changes, update
these files in the same pull request.

## API at a glance

| Endpoint | Access | Success | Errors |
| --- | --- | --- | --- |
| `GET /backend/v0/hello` | Public | `200 {"message": "Welcome to <APP_NAME>"}` | — |
| `GET /backend/v0/health` | Public | `200 {"status": "UP"}` | — |
| `GET /backend/v0/greeting` | Bearer JWT (Auth0) | `200 {"message": "Hello <name>"}` | `401 ERR_TOKEN_REQUIRED`, `401 ERR_ILLEGAL_TOKEN` |
| Any other path or method under `/backend/*` | — | — | `404 ERR_NOT_FOUND` |

Exact contracts: [.kiro/steering/product.md](../.kiro/steering/product.md) and the OpenAPI spec.

## Quick start (target state)

```bash
cd backend
cp .env.example .env        # set APP_NAME, AUTH0_DOMAIN, AUTH0_AUDIENCE
make ci                     # tidy, lint, test, vulnerability scan, build
go run ./cmd/backend        # listens on :8000
curl http://localhost:8000/backend/v0/health
```

Run the whole app with Docker Compose from the repo root (EP-3, FT-6).

## Related

- Project rules for humans and AI agents: [AGENTS.md](../AGENTS.md)
- Project-wide steering: [.kiro/steering/](../.kiro/steering/) (`product.md`, `tech.md`,
  `design.md`, `backend.md`)
- Requirements: [docs/requirements/](../docs/requirements/README.md)
- Backlog: [EP-1 FT-1](../docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md),
  [EP-4 FT-9 JWT verification](../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md)
- Original design input: [docs/references/backend-techstack-and-layout.md](../docs/references/backend-techstack-and-layout.md)
- Auth0 guide: [docs/references/Auth0-Getting-Started.md](../docs/references/Auth0-Getting-Started.md)
