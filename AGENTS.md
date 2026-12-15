# AGENTS.md

Instructions for AI coding agents (Kiro, Claude Code, Copilot, Codex and others) and for
humans working in this repository.

## Purpose

This repository is the teaching example for the guest talk "Software Testing in Industry"
(RMIT, Software Engineering Fundamentals for IT). Its job is to **show students how an
industry team goes from requirement to automated test**. The application is deliberately
small; the process around it is the point.

So every change must keep the chain visible:

```text
Requirement -> Epic -> Feature -> Story (with AC) -> Task -> Test case -> Automated test -> CI run
```

Read these before changing anything:

- [.kiro/steering/product.md](.kiro/steering/product.md): what the app does, exact API contracts
- [.kiro/steering/tech.md](.kiro/steering/tech.md): stack, commands, CI rules
- [.kiro/steering/design.md](.kiro/steering/design.md): architecture, auth flow, conventions
- [.kiro/steering/testing.md](.kiro/steering/testing.md): test design rules and the `docs/test/`
  layout; read it before writing test designs or test cases
- [backend/README.md](backend/README.md) and [backend/design/](backend/design/)
  (`product.md`, `tech.md`, `design.md`): **source of truth for the backend**; read them
  before changing anything in `backend/`
- [frontend/README.md](frontend/README.md) and [frontend/design/](frontend/design/)
  (`product.md`, `tech.md`, `design.md`): **source of truth for the frontend**; read them
  before changing anything in `frontend/`
- [playwright/README.md](playwright/README.md) and [playwright/design/](playwright/design/)
  (`product.md`, `tech.md`, `design.md`): **source of truth for the automated functional and
  E2E tests**; read them before changing anything in `playwright/`, and follow
  [Adding a test case](playwright/design/design.md#adding-a-test-case) for a new test
- [docs/talk/software-testing-in-industry-guest-talk.md](docs/talk/software-testing-in-industry-guest-talk.md):
  the talk outline the example must support

## Layout

| Path | Contents |
| --- | --- |
| `.kiro/specs/<feature>/` | Kiro feature specs: `requirements.md`, `design.md`, `tasks.md` |
| `.kiro/steering/` | `product.md`, `tech.md`, `design.md`, `testing.md` (always-on), `backend.md` (loaded for `backend/**`), `frontend.md` (loaded for `frontend/**`), `playwright.md` (loaded for `playwright/**`) |
| `.github/workflows/` | `backend-pr.yml`, `backend-build.yml`, `frontend-pr.yml`, `frontend-build.yml` |
| `docs/talk/` | Guest talk outline, `presentation/` (slides as Markdown pages, start at its `README.md`), `slides/` (the PowerPoint deck, built from those pages by `build_pptx.py`), `assets/` |
| `docs/references/` | Reference guides used as design input (`Auth0-Getting-Started.md`, `backend-techstack-and-layout.md`) |
| `docs/requirements/` | Requirements (REQ-*), decisions and open questions |
| `docs/epics-and-stories/` | Epics, features, stories (with AC) and tasks |
| `docs/design/` | High level design, diagrams |
| `docs/test/` | Test design and test cases per feature: `<FT-id>/` |
| `docs/assignment/` | Student assignments that use this example (e.g. the Logout test design) |
| `backend/` | Go + Echo service, `Dockerfile`, `README.md`, `design/` (product, tech, design), `api/` (OpenAPI + Markdown) |
| `frontend/` | React + Material UI app, `README.md`, `design/` (product, tech, design), `public/config.json`, `Dockerfile` |
| `playwright/` | Playwright functional (API) and E2E tests: `README.md`, `design/` (product, tech, design), `test-cases/`, then `src/` and `tests/` |
| `playwright/test-cases/` | Map from `docs/test/` cases to Playwright specs: `functional/`, `e2e/` |
| `test/grafana-k6/` | k6 performance tests |
| `test/README.md` | What lives in `test/` and how to run it |
| `docker-compose.yml` | Frontend on 5173, backend on 8000 |
| `docker-compose.ghcr.yml` | Compose override: run the published `ghcr.io` images instead of building |
| `.env.example` | Placeholders for the backend and Compose settings; copy to `.env` (never commit `.env`) |
| `docker/` | `config.json.tmp`: template for the frontend `config.json`; copy to `docker/config.json` |

Do not create new top-level folders without updating this file and the README.

## Scope of work

Backend and frontend are separate services. Keep every task inside its own service:

- A **backend** task (FT-1, FT-5, FT-9, backend parts of FT-12, …) is implemented and
  reasoned about **only inside `backend/`** (test automation tasks in these features go in
  `playwright/`, see below). Do not read frontend code to decide backend
  behaviour; use the API contract (`backend/api/`, `.kiro/steering/product.md`).
- A **frontend** task (FT-2, FT-4, FT-8, FT-10, FT-11, FT-13, frontend parts of FT-12, …)
  is implemented and reasoned about **only inside `frontend/`**, again against the API
  contract, never the backend's internals.
- A task that needs both sides (e.g. FT-12) is split into a backend part and a frontend part,
  each done in its own folder (and ideally its own PR).

Allowed exceptions, kept to the files that belong to that service:

| Path | When |
| --- | --- |
| `.github/workflows/backend-*.yml` / `frontend-*.yml` | That service's CI tasks (FT-1 TK-8, TK-10; FT-2) |
| `docs/` (requirements, epics-and-stories, test) | Updating status, traceability or test cases for the task |
| Root `.gitattributes`, `.github/dependabot.yml` | Shared repo settings, touched only when the task needs it |
| `docker-compose.yml`, `test/`, `playwright/` | Only EP-3 and test-automation tasks, not service tasks |

If a task seems to need changes in the other service, stop and raise it as a separate task.

### Playwright layout

```text
playwright/
├── design/              # product.md, tech.md, design.md
├── test-cases/          # functional/README.md, e2e/README.md: case -> spec -> status
├── src/                 # shared code: config, auth, API clients, Page Objects, fixtures
└── tests/
    ├── setup/           # one browser login per run
    ├── api/{public,secured}/   # functional tests, @api
    └── e2e/{public,secured}/   # end-to-end tests, @e2e
```

The full layout and its rules are in [playwright/design/design.md](playwright/design/design.md).

A **test automation** task is implemented only inside `playwright/` (plus the `docs/`
updates below), and tests the services through the API contract and the browser, never
through their internals.

## Rules

### Traceability

0. New or changed requirements go into `docs/requirements/` first, with a source and
   status. Every epic and feature lists the requirements it covers.
1. Every story in `docs/epics-and-stories/` has an ID and testable Acceptance Criteria
   written as Given/When/Then. No testable AC, no implementation.
2. Every test case in `docs/test/` has an ID, links to its story and AC, and lists
   preconditions, test data, steps, expected result, type (positive, negative, boundary,
   security, performance) and priority.
3. Every automated test names the test case it implements, in the test title or a tag,
   e.g. `test('TC-GREET-02 missing token returns 401 @api', ...)`.
4. When behaviour changes, update the story, the test case and the automated test in the
   same pull request.
5. Every case in `docs/test/*/test-cases/` has one row in
   [playwright/test-cases/](playwright/test-cases/README.md); adding or automating a case
   updates that row in the same pull request.

### Test design

Follow [.kiro/steering/testing.md](.kiro/steering/testing.md). In short:

- Backend: functional API tests only, designed from `backend/api/openapi.yaml`.
- Frontend: end-to-end tests only.
- Layout: one `docs/test/<FT-id>/test-design.md` per feature, and one file per case in
  `docs/test/<FT-id>/test-cases/`, named `TC-<AREA>-<nn>-<TK or ST id>-<name>.md`. Unit test
  and tooling case documents go in `docs/test/<FT-id>/unit-tests/`, named the same way.
- Every test design has a table of contents.

### Suggested ID scheme

| Item | Pattern | Example |
| --- | --- | --- |
| Requirement | `REQ-<GROUP>-<nn>` (APP, DEL, TST, NFR, CON, PRC) | `REQ-APP-04` |
| Decision / open question | `DEC-<nn>` / `OQ-<nn>` | `OQ-02` |
| Epic | `EP-<n>` | `EP-1` |
| Feature | `FT-<n>` | `FT-2` |
| Story | `ST-<n>` | `ST-5` |
| Task | `TK-<n>` | `TK-12` |
| Bug | `BUG-<n>` | `BUG-1` |
| Test case | `TC-<AREA>-<nn>` | `TC-GREET-02` |

### API contract

- The contracts in `product.md` are the source of truth: paths, status codes, JSON field
  names (`message`, `error-code`, `error-message`) and error codes are exact. Tests assert
  them exactly, so do not rename or reword them without updating `product.md` first.
- All backend routes live under `/backend/v0/`. Any unknown path or unsupported method
  under `/backend/*` returns the `404 ERR_NOT_FOUND` body, never Echo's default error.
  The exceptions: `OPTIONS` on a known path and CORS preflights return `204` (see
  `product.md`, "CORS").

### Security

- Never commit secrets: Auth0 client secrets, test-user passwords, tokens. Use
  environment variables locally and GitHub Actions secrets in CI. Provide `.env.example`
  files with placeholders only.
- The frontend keeps access and refresh tokens **in memory only**: no `localStorage`,
  `sessionStorage` or cookies readable by JavaScript.
- `frontend/public/config.json` holds public settings only (backend URL, Auth0 domain,
  client id, audience, redirect URI). The SPA is a public client and has no secret.

### Code and tests

- Backend: follow `backend/design/`. Go, Echo v5, golangci-lint v2 clean (gofumpt,
  goimports), table-driven unit tests next to the code (`*_test.go`). Update
  `backend/design/` in the same PR when the backend changes.
- Frontend: follow `frontend/design/`. React 19, TypeScript strict, MUI with the M3 theme,
  ESLint and Prettier clean, Vitest tests next to components. Update `frontend/design/` in
  the same PR when the frontend changes.
- Playwright: follow `playwright/design/`. Role-based locators, Page Object Model,
  independent tests that set up their own data, separate projects and tags for `@api` and
  `@e2e`, ESLint, Prettier and type check clean (`npm run check`). Update
  `playwright/design/` in the same PR when the test project changes.
- k6: every script declares `thresholds` so it passes or fails on its own; never point a
  load test at anything but a local or test environment.
- Keep examples small and readable: students will read this code on a slide.

### CI

- `backend-pr` / `frontend-pr` run on pull requests to `main` that touch `backend/**` or
  `frontend/**`: unit tests and lint. Both must pass to merge (set as required checks).
- `backend-build` / `frontend-build` run on push to `main` for the same paths: build the
  Docker image, push it to `ghcr.io` tagged with the commit SHA and `latest`.

### Working style

- Small pull requests, one story or task each, titled with its ID.
- Conventional commit messages (`feat:`, `fix:`, `test:`, `docs:`, `ci:`).
- Run the unit tests and linters for the part you changed before opening a PR.
- If the spec is ambiguous, ask or record the question in the feature spec. Do not guess
  silently.
