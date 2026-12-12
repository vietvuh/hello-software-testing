# FT-2 Frontend application layout

| Field | Value |
| --- | --- |
| Issue | [#10](https://github.com/vietvuh/hello-software-testing/issues/10) |
| Epic | EP-1 |
| Status | In progress |
| Requirements | REQ-APP-11, 12; REQ-DEL-01 to 04, 08, 09; REQ-NFR-02, 04; REQ-CON-02; REQ-TST-04 ([docs/requirements](../../requirements/README.md)) |
| Area | frontend, CI |
| Design reference | [frontend/design/](../../../frontend/design/) (maintained); original input [frontend-techstack-and-layout.md](../../references/frontend-techstack-and-layout.md) |

## Description

Set up the React + Material UI frontend so later features can add pages with tests, with
runtime configuration loaded from `config.json`, a CI check on pull requests, and a Docker
image published on merge.

## Design reference

The maintained frontend design is [frontend/design/](../../../frontend/design/) (`product.md`,
`tech.md`, `design.md`) with [frontend/README.md](../../../frontend/README.md). The original
input is [docs/references/frontend-techstack-and-layout.md](../../references/frontend-techstack-and-layout.md).
It is followed for `backendUrl` (DEC-16) and `public/config.json` (DEC-17). Where it
differs from other requirements or decisions, these win:

| Topic | Reference says | Use | Why |
| --- | --- | --- | --- |
| IdP settings in `config.json` | `github { clientId, owner, repo, apiUrl }`, `api/github.ts` | `idp.auth0 { domain, clientId, audience, redirectUri, scope }`, `src/auth/` | Auth0 is the IdP (DEC-02) |
| Backend URL default | `http://localhost:8080` | `http://localhost:8000` | Backend port 8000 (REQ-DEL-05) |
| Container port | nginx-unprivileged on 8080 | nginx listens on **5173** | Frontend port 5173 (REQ-DEL-05, DEC-20), same as the Vite dev server, so Auth0 callback and CORS settings use one origin |
| Workflow files | `frontend-ci.yml`, `frontend-release.yml` | `frontend-pr.yml`, `frontend-build.yml` | REQ-DEL-08, 09 |
| Image tags | `latest`, `sha-<short>`, semver | full commit SHA and `latest` | REQ-DEL-03, same as backend |
| Routing | React Router (paths) | React Router **hash** routes (`/#/login`, `/#/profile`) | DEC-03 |
| Auth and tokens | not covered | `@auth0/auth0-react`, memory cache, silent login | FT-8, FT-13, REQ-NFR-01 |
| Node version | Node 24 LTS | **Node 26 LTS** | DEC-18 |

## Scope

1. **Frontend tech stack definition, in detail**: [frontend/design/tech.md](../../../frontend/design/tech.md)
   (Node, TypeScript strict, React 19, Vite, MUI v7+ with M3 theme, React Router, TanStack
   Query, Zod, `@auth0/auth0-react`, pnpm, Vitest + Testing Library + MSW, ESLint 9,
   Prettier, Husky + lint-staged), kept in line with `.kiro/steering/tech.md`.
2. **Project structure** in `frontend/` per [frontend/design/design.md](../../../frontend/design/design.md):
   app shell with M3 theme (`src/theme/`), providers, hash routes for `/`, `/#/login`,
   `/#/profile` (placeholders), `src/config/` loading, test helpers and MSW mocks, one sample
   component with a test, formatting rules (LF, 2 spaces), Husky pre-commit.
3. **Runtime config**: `frontend/public/config.json` holds local defaults and is served at
   `/config.json`; Docker Compose (bind mount) or a Kubernetes ConfigMap replaces it at
   runtime. On first
   load the app fetches it (`cache: no-store`) before rendering, validates it with Zod, and
   exposes `backendUrl` and `idp.auth0` through `useConfig()`. Invalid or missing config
   shows an error screen. The file can be replaced at deploy time (volume mount) without
   rebuilding the image.
4. **Dockerfile**: multi-stage, Node build stage, nginx-unprivileged runtime listening on
   5173, SPA fallback, `no-store` for `index.html` and `config.json`.
5. **CI on pull requests** (`.github/workflows/frontend-pr.yml`): always runs, detects
   `frontend/**` changes, then install (frozen lockfile) → format check → lint
   (`--max-warnings=0`) → typecheck → tests with coverage thresholds → build; the PR cannot
   merge if any step fails (required check).
6. **Image build on merge** (`.github/workflows/frontend-build.yml`): runs on push to `main`
   that changes `frontend/**`; builds `frontend/Dockerfile` and pushes
   `ghcr.io/vietvuh/hello-software-testing/fe:<commit-sha>` and `:latest`.
7. **[frontend/README.md](../../../frontend/README.md)** with a local build and run guide,
   verified once the code exists.

Out of scope: landing page content (FT-4), login and profile behaviour.

## Feature acceptance criteria

```gherkin
Scenario: Config is loaded at start-up
  Given /config.json is served with a backend url and Auth0 settings
  When the app loads in the browser for the first time
  Then it requests /config.json before rendering pages
  And the backend url and Auth0 settings are available to the app

Scenario: Config can change without a rebuild
  Given the frontend image is running
  When /config.json is replaced with a different backend url
  Then after a reload the app uses the new url

Scenario: Config is missing or invalid
  Given /config.json cannot be loaded or is not valid JSON
  When the app loads
  Then it shows a clear error message instead of a blank page

Scenario: Failing PR cannot merge
  Given a pull request to main changes files under frontend/
  When formatting, lint, typecheck, a unit test, coverage threshold or the build fails
  Then the frontend-pr check fails and the PR cannot be merged

Scenario: Local guide works
  Given a fresh clone with the prerequisites in frontend/README.md
  When I follow its "Build and run locally" steps
  Then each command succeeds and the app opens on http://localhost:5173

Scenario: Image is published on merge
  Given a change under frontend/ is merged to main
  When frontend-build finishes
  Then ghcr.io/vietvuh/hello-software-testing/fe has tags <commit-sha> and latest
```

## Tasks

Purely technical feature, so it breaks down directly into tasks (no user stories).

| ID | Task | Depends on | Estimate | Status | Issue |
| --- | --- | --- | --- | --- | --- |
| [TK-11](FT-2-tasks/TK-11-frontend-tech-stack.md) | Confirm and pin the frontend tech stack; verify the README guide | — | S | Done | [#32](https://github.com/vietvuh/hello-software-testing/issues/32) |
| [TK-12](FT-2-tasks/TK-12-scaffold-vite-react.md) | Scaffold the Vite + React + TypeScript app | TK-11 | M | Done | [#33](https://github.com/vietvuh/hello-software-testing/issues/33) |
| [TK-13](FT-2-tasks/TK-13-format-lint-hooks.md) | Formatting, lint and Git hooks | TK-12 | M | Done | [#34](https://github.com/vietvuh/hello-software-testing/issues/34) |
| [TK-14](FT-2-tasks/TK-14-unit-test-setup.md) | Unit and component test setup | TK-12 | M | Done | [#35](https://github.com/vietvuh/hello-software-testing/issues/35) |
| [TK-15](FT-2-tasks/TK-15-runtime-config.md) | Load runtime configuration from /config.json | TK-12, TK-14 | M | Done | [#36](https://github.com/vietvuh/hello-software-testing/issues/36) |
| [TK-16](FT-2-tasks/TK-16-material3-theme.md) | Material 3 theme with MUI | TK-12 | M | Done | [#37](https://github.com/vietvuh/hello-software-testing/issues/37) |
| [TK-17](FT-2-tasks/TK-17-app-shell-and-routes.md) | App shell, providers and hash routes | TK-15, TK-16 | M | Done | [#38](https://github.com/vietvuh/hello-software-testing/issues/38) |
| [TK-18](FT-2-tasks/TK-18-api-client.md) | API client and query client | TK-15 | S | Done | [#39](https://github.com/vietvuh/hello-software-testing/issues/39) |
| [TK-19](FT-2-tasks/TK-19-dockerfile-nginx.md) | Frontend Dockerfile and nginx config | TK-15, TK-17 | M | Done | [#40](https://github.com/vietvuh/hello-software-testing/issues/40) |
| [TK-20](FT-2-tasks/TK-20-frontend-pr-workflow.md) | frontend-pr workflow (checks on PRs) | TK-13, TK-14 | M | Draft | [#41](https://github.com/vietvuh/hello-software-testing/issues/41) |
| [TK-21](FT-2-tasks/TK-21-frontend-required-check.md) | Make frontend-pr a required check on main (repo admin) | TK-20, TK-9 | S | Draft | [#42](https://github.com/vietvuh/hello-software-testing/issues/42) |
| [TK-22](FT-2-tasks/TK-22-frontend-build-workflow.md) | frontend-build workflow (publish image on merge) | TK-19 | M | Draft | [#43](https://github.com/vietvuh/hello-software-testing/issues/43) |
| [TK-23](FT-2-tasks/TK-23-dependabot.md) | Dependency updates (Dependabot) | TK-12, TK-19 | S | Draft | [#44](https://github.com/vietvuh/hello-software-testing/issues/44) |
| [TK-41](FT-2-tasks/TK-41-e2e-ui-foundation.md) | E2E foundation: UI fixtures, config stub and page objects | TK-33, TK-17 | S | Done | [#67](https://github.com/vietvuh/hello-software-testing/issues/67) |
| [TK-42](FT-2-tasks/TK-42-e2e-config-loading.md) | E2E tests: loading config.json | TK-41, TK-15 | M | Done | [#68](https://github.com/vietvuh/hello-software-testing/issues/68) |
| [TK-43](FT-2-tasks/TK-43-e2e-config-errors.md) | E2E tests: missing or invalid config.json | TK-41, TK-15 | S | Done | [#69](https://github.com/vietvuh/hello-software-testing/issues/69) |
| [TK-44](FT-2-tasks/TK-44-e2e-app-shell-routes.md) | E2E tests: app shell and routes | TK-41, TK-17 | S | Done | [#70](https://github.com/vietvuh/hello-software-testing/issues/70) |
| [TK-45](FT-2-tasks/TK-45-e2e-theme.md) | E2E tests: light and dark theme | TK-41, TK-16 | S | Done | [#71](https://github.com/vietvuh/hello-software-testing/issues/71) |

Suggested order: TK-11 → TK-12 → TK-13, TK-14, TK-16 in parallel → TK-15 → TK-17, TK-18 →
TK-19 → TK-20 → TK-21, TK-22, TK-23. The E2E tasks follow the code they test: TK-41 after
TK-17, then TK-42 to TK-45 in parallel.

## Test focus

- Config loading: valid, missing, malformed (equivalence partitioning).
- Path filters and image tags, as in FT-1.
- E2E: [test design](../../test/FT-2/test-design.md) and its test cases (TK-41 to TK-45).

## Dependencies

- FT-3 provides the Auth0 values for `config.json`.


