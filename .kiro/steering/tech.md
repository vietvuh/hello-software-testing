---
inclusion: always
---

# Tech

## Stack

| Area | Choice | Notes |
| --- | --- | --- |
| Backend | Go 1.27.5, Echo v5 (v5.4.7) | Module in `backend/`; exact versions in `backend/go.mod` and `backend/design/tech.md` |
| Frontend | React 19 (19.3.1), TypeScript 6.0.3, Material UI (MUI) 9.6.0 with M3 theme, Node 26 LTS (26.15.0), pnpm 12.29.0 | App in `frontend/`, served as static files; exact versions in `frontend/design/tech.md` ("Pinned versions") |
| Identity provider | Auth0 (OIDC) | SPA application + API in one Auth0 tenant; Authorization Code + PKCE via `@auth0/auth0-react` |
| Token validation | Go JWT + JWKS library (e.g. `lestrrat-go/jwx` or Auth0's `go-jwt-middleware`) | RS256, keys from the tenant JWKS |
| Containers | Docker, multi-stage builds | One `Dockerfile` in `backend/`, one in `frontend/` |
| Registry | GitHub Packages: `ghcr.io/vietvuh/hello-software-testing/be` and `/fe` | Tags: commit SHA and `latest` |
| Local run | Docker Compose | `docker-compose.yml` at repo root |
| CI | GitHub Actions | `.github/workflows/` |
| Functional + E2E tests | Playwright (TypeScript) | `playwright/`; source of truth [playwright/design/](../../playwright/design/) (`product.md`, `tech.md`, `design.md`), also loaded via `playwright.md` steering |
| Performance tests | Grafana k6 (JavaScript) | `test/grafana-k6/` |
| Static analysis | golangci-lint v2.15.0 + govulncheck v1.10.0 (backend), ESLint (frontend) | Gate PRs; backend versions pinned in `backend/Makefile` and `backend/go.mod` |
| Frontend design | [frontend/design/](../../frontend/design/) (`product.md`, `tech.md`, `design.md`) | Source of truth for the frontend; also loaded via `frontend.md` steering |
| Backend design | [backend/design/](../../backend/design/) (`product.md`, `tech.md`, `design.md`) | Source of truth for the backend; also loaded via `backend.md` steering |

## Ports and URLs (local defaults)

| Service | URL |
| --- | --- |
| Frontend | `http://localhost:5173` |
| Backend | `http://localhost:8000/backend/v0` |
| Frontend config | `http://localhost:5173/config.json` |

## Configuration

Backend (environment variables, placeholders in `backend/.env.example`):

| Variable | Purpose |
| --- | --- |
| `APP_NAME` | Name used in the `/hello` welcome message |
| `PORT` | Listen port, default `8000` |
| `AUTH0_DOMAIN` | Auth0 tenant domain, e.g. `your-tenant.eu.auth0.com`; issuer and JWKS URL derive from it |
| `AUTH0_AUDIENCE` | Identifier of the Auth0 API the access token must be issued for |
| `CORS_ALLOWED_ORIGINS` | Frontend origin(s), default `http://localhost:5173` |

Frontend: `frontend/public/config.json` (defaults), served as `/config.json` and
overridable at deploy time (e.g. a Compose volume mount). Public values only; shape in
`design.md`.

## Common commands (target state)

```bash
# Backend
cd backend && make ci && go run ./cmd/backend

# Frontend
cd frontend && pnpm install --frozen-lockfile && pnpm test:ci && pnpm lint && pnpm dev

# Whole app
docker compose up --build

# Tests (app must be running)
cd playwright && npm ci && npm test                            # all
npm run test:api                                               # functional API tests
npm run test:e2e                                               # E2E UI tests
cd .. && k6 run test/grafana-k6/hello-load.js                           # performance
```

## CI workflows

| Workflow | Trigger | Steps | Gate |
| --- | --- | --- | --- |
| `backend-pr.yml` | `pull_request` to `main`, paths `backend/**` | `go test ./...`, `golangci-lint` | Required check: merge blocked on failure |
| `backend-build.yml` | `push` to `main`, paths `backend/**` | Build `backend/Dockerfile`, push `ghcr.io/vietvuh/hello-software-testing/be:<sha>` and `:latest` | — |
| `frontend-pr.yml` | `pull_request` to `main`, paths `frontend/**` | `pnpm test:ci`, `pnpm lint` | Required check: merge blocked on failure |
| `frontend-build.yml` | `push` to `main`, paths `frontend/**` | Build `frontend/Dockerfile`, push `ghcr.io/vietvuh/hello-software-testing/fe:<sha>` and `:latest` | — |

- Image pushes use `GITHUB_TOKEN` with `packages: write`.
- "Merge blocked" needs branch protection on `main` with the PR workflows as required
  status checks; workflows alone cannot enforce it.
- Playwright and k6 workflows are planned later (later epics) and can run against the
  Compose stack inside the runner.

## Constraints

- No secrets in git. CI secrets (e.g. Auth0 test-user credentials) go in GitHub Actions secrets.
- Keep dependencies few: this code is read by students.
