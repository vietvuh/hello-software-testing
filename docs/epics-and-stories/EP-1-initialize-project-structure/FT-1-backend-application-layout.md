# FT-1 Backend application layout

| Field | Value |
| --- | --- |
| Issue | [#9](https://github.com/vietvuh/hello-software-testing/issues/9) |
| Epic | EP-1 |
| Status | In progress |
| Requirements | REQ-APP-08, 09, 10, 24 (spec for REQ-APP-01 to 05); REQ-DEL-01 to 04, 06, 07; REQ-CON-01; REQ-TST-03, 08 ([docs/requirements](../../requirements/README.md)) |
| Area | backend, CI, test |
| Design reference | [backend/design/](../../../backend/design/) (maintained); original input [backend-techstack-and-layout.md](../../references/backend-techstack-and-layout.md) |

## Description

Set up the Go + Echo backend so developers can add endpoints with tests from day one, with
an OpenAPI spec covering every API in the product spec, a CI check on pull requests, and a
Docker image published on merge.

## Design reference

The maintained backend design is [backend/design/](../../../backend/design/) (`product.md`,
`tech.md`, `design.md`) with [backend/README.md](../../../backend/README.md). The original input is
[docs/references/backend-techstack-and-layout.md](../../references/backend-techstack-and-layout.md),
which covers tech stack, project layout, design rules, route
registration, Makefile, lint/editor config and testing approach. It is aligned with the
decisions (Echo v5, "Welcome", `backend/api/`). Two notes:

- `deploy/k8s/` in the reference is future design, not built in this feature (REQ-DEL-11).
- Health body: `200 {"status": "UP"}` as in product.md.

## Scope

1. **Backend tech stack definition, in detail**: Go version, Echo v5 (DEC-09), JWT/JWKS library,
   config loading, logging, test and lint tools (`go test`, `golangci-lint`), documented in
   `backend/README.md` and kept in line with `.kiro/steering/tech.md`.
2. **OpenAPI spec** in `backend/api/` (OpenAPI 3.1, plus a generated Markdown version) covering all listed APIs:
   `GET /backend/v0/hello`, `GET /backend/v0/greeting` (bearer auth, both 401 cases),
   `GET /backend/v0/health`, and the shared `404 ERR_NOT_FOUND` error. Schemas use the
   exact field names from `product.md`.
3. **Project structure** in `backend/`: Go module, Echo server on port 8000 (`PORT`),
   `/backend/v0` route group, config from environment, error type and error handler,
   the health endpoint as the sample handler with a table-driven unit test (TK-5), `Dockerfile` (multi-stage, non-root),
   `.env.example`.
4. **CI on pull requests** (`.github/workflows/backend-pr.yml`): runs on PRs to `main` that
   change `backend/**`; runs `go test ./...` and `golangci-lint`; the PR cannot merge if
   either fails.
5. **Image build on merge** (`.github/workflows/backend-build.yml`): runs on push to `main`
   that changes `backend/**`; builds `backend/Dockerfile` and pushes
   `ghcr.io/vietvuh/hello-software-testing/be:<commit-sha>` and `:latest`.
6. **Functional API tests** in `playwright/` for the FT-1 test cases in
   [docs/test/FT-1/test-cases/](../../test/FT-1/test-cases/) (TK-36 to TK-40; TK-35 in FT-14
   automates the first one).

Out of scope: implementing `/hello` (FT-5), `/greeting`, Auth0 token validation.

## Feature acceptance criteria

```gherkin
Scenario: Backend skeleton runs
  Given the backend is built from backend/
  When it starts with default settings
  Then it listens on port 8000 and serves routes under /backend/v0

Scenario: OpenAPI spec covers all listed APIs
  Given backend/api/ contains the OpenAPI document
  When it is validated with an OpenAPI linter
  Then it is valid and describes /hello, /greeting, /health and the 404 error with the exact
    status codes and JSON fields from product.md

Scenario: Failing PR cannot merge
  Given a pull request to main changes files under backend/
  When a unit test fails or golangci-lint reports an issue
  Then the backend-pr check fails and the PR cannot be merged

Scenario: PR outside backend/ does not trigger the backend check
  Given a pull request changes only files outside backend/
  Then backend-pr does not run

Scenario: Image is published on merge
  Given a change under backend/ is merged to main
  When backend-build finishes
  Then ghcr.io/vietvuh/hello-software-testing/be has tags <commit-sha> and latest pointing to
    the same image

Scenario: Functional test cases are automated
  Given the backend is running
  When the Playwright API tests run
  Then every case in docs/test/FT-1/test-cases/ passes, or is marked Manual with a reason
```

## Tasks

Purely technical feature, so it breaks down directly into tasks (no user stories). Each task
has its own description and acceptance criteria.

| ID | Task | Depends on | Estimate | Status | Issue |
| --- | --- | --- | --- | --- | --- |
| [TK-1](FT-1-tasks/TK-1-backend-tech-stack.md) | Define the backend tech stack in detail | — | S | In progress | [#22](https://github.com/vietvuh/hello-software-testing/issues/22) |
| [TK-2](FT-1-tasks/TK-2-openapi-spec.md) | Write the OpenAPI spec for all listed APIs | TK-1 | M | Done | [#23](https://github.com/vietvuh/hello-software-testing/issues/23) |
| [TK-3](FT-1-tasks/TK-3-scaffold-echo-server.md) | Scaffold the Go module and Echo server | TK-1 | M | Done | [#24](https://github.com/vietvuh/hello-software-testing/issues/24) |
| [TK-4](FT-1-tasks/TK-4-error-model-and-not-found.md) | Shared error model and not-found handling | TK-3 | S | Done | [#25](https://github.com/vietvuh/hello-software-testing/issues/25) |
| [TK-5](FT-1-tasks/TK-5-health-endpoint-and-unit-test.md) | Health endpoint as the sample handler, with unit tests | TK-3, TK-4 | S | Done | [#26](https://github.com/vietvuh/hello-software-testing/issues/26) |
| [TK-6](FT-1-tasks/TK-6-lint-and-make-targets.md) | Lint configuration and developer commands | TK-3 | S | Done | [#27](https://github.com/vietvuh/hello-software-testing/issues/27) |
| [TK-7](FT-1-tasks/TK-7-dockerfile.md) | Backend Dockerfile and local env example | TK-3, TK-5 | S | Draft | [#28](https://github.com/vietvuh/hello-software-testing/issues/28) |
| [TK-8](FT-1-tasks/TK-8-backend-pr-workflow.md) | backend-pr workflow (unit tests and lint on PRs) | TK-5, TK-6 | M | Draft | [#29](https://github.com/vietvuh/hello-software-testing/issues/29) |
| [TK-9](FT-1-tasks/TK-9-branch-protection.md) | Make backend-pr a required check on main (repo admin) | TK-8 | S | Draft | [#30](https://github.com/vietvuh/hello-software-testing/issues/30) |
| [TK-10](FT-1-tasks/TK-10-backend-build-workflow.md) | backend-build workflow (publish image on merge) | TK-7 | M | Draft | [#31](https://github.com/vietvuh/hello-software-testing/issues/31) |
| [TK-31](FT-1-tasks/TK-31-cors-configuration.md) | CORS with allowed origins from the environment and `.env` | TK-3, TK-4 | S | In progress | [#54](https://github.com/vietvuh/hello-software-testing/issues/54) |
| [TK-36](FT-1-tasks/TK-36-api-tests-health.md) | Functional tests for the health check | TK-35, TK-5 | S | Draft | [#59](https://github.com/vietvuh/hello-software-testing/issues/59) |
| [TK-37](FT-1-tasks/TK-37-api-tests-not-found-paths.md) | Functional tests for not-found paths | TK-35, TK-4 | M | Draft | [#60](https://github.com/vietvuh/hello-software-testing/issues/60) |
| [TK-38](FT-1-tasks/TK-38-api-tests-not-found-methods.md) | Functional tests for unsupported methods and OPTIONS | TK-37 | S | Draft | [#61](https://github.com/vietvuh/hello-software-testing/issues/61) |
| [TK-39](FT-1-tasks/TK-39-api-tests-cors.md) | Functional tests for CORS | TK-35, TK-31 | M | Draft | [#62](https://github.com/vietvuh/hello-software-testing/issues/62) |
| [TK-40](FT-1-tasks/TK-40-api-tests-cors-several-origins.md) | Functional test for several allowed origins | TK-39 | M | Draft | [#63](https://github.com/vietvuh/hello-software-testing/issues/63) |

Suggested order: TK-1 → TK-2 and TK-3 in parallel → TK-4, TK-6 → TK-5 → TK-7 → TK-8 →
TK-9, TK-10.

Functional tests (after TK-35): TK-36 and TK-37 → TK-38; TK-39 → TK-40. TK-36 to TK-40 are
test automation tasks, implemented in `playwright/`, not in `backend/`.

## Test focus

- Functional API test design and cases:
  [docs/test/FT-1/test-design.md](../../test/FT-1/test-design.md).
- Unit tests run and fail the build when broken (try it on purpose once).
- Path filters: backend changes trigger, other changes don't (decision table: path × event).
- Image tags match the merge commit SHA.
- OpenAPI spec lint in CI (optional, recommended).

## Dependencies

- None. Branch protection on `main` must be set by a repo admin.

## Open questions

- OQ-02: should the backend also serve the spec over HTTP? Note that a served
  path under `/backend/*` must be exempt from the 404 rule.
