# Playwright tests

Functional (API) tests for the backend and end-to-end (UI) tests for the whole app, written
with [Playwright](https://playwright.dev) and TypeScript.

> **Status:** design only. The documents below are in place; `package.json`, the
> configuration and the tests are not created yet, so the commands on this page do not run
> until they are.

## Purpose

This folder turns the test cases in [`docs/test/`](../docs/test/) into automated tests, so a
student can follow one behaviour from Acceptance Criteria to test case to code. See
[design/product.md](design/product.md).

| Suite | What it checks | Browser? | Run command |
| --- | --- | --- | --- |
| Functional (API) | The backend's REST API | No | `npm run test:api` |
| E2E (UI) | User journeys through the web app | Yes | `npm run test:e2e` |

Each suite has **public** tests (no credentials) and **secured** tests (signed-in user).

## What is where

| Path | Contents |
| --- | --- |
| [design/product.md](design/product.md) | Why Playwright, what it covers for backend and frontend |
| [design/tech.md](design/tech.md) | Stack, environment variables, configuration, lint and formatting |
| [design/design.md](design/design.md) | Project layout, authentication, shared code, how to add a test |
| [test-cases/](test-cases/README.md) | Which test case is automated where |
| `src/` | Shared code: config, auth, API clients, Page Objects, fixtures (to be created) |
| `tests/` | `setup/`, `api/{public,secured}/`, `e2e/{public,secured}/` (to be created) |

## Build

You need Node.js 26 LTS.

```bash
cd playwright && npm ci
```

```bash
npx playwright install --with-deps chromium
```

```bash
cp .env.example .env
```

The defaults in `.env` point at the local stack. Fill in the Auth0 values only if you run the
secured tests; never commit them.

Check formatting, lint and types:

```bash
npm run check
```

## Run

Start the app first, from the repository root:

```bash
docker compose up --build
```

`docker-compose.yml` is delivered by FT-6. Until then, start the backend on its own as
described in [backend/README.md](../backend/README.md); that is enough for the public API
tests.

Then, in `playwright/`:

| Command | Runs | Needs |
| --- | --- | --- |
| `npm run test:api:public` | Public API tests | Backend |
| `npm run test:api` | All API tests | Backend, frontend, test user |
| `npm run test:e2e:public` | Visitor journeys | Backend, frontend |
| `npm run test:e2e` | All E2E tests | Backend, frontend, test user |
| `npm test` | Everything | Backend, frontend, test user |
| `npm run report` | Opens the last HTML report | A previous run |

One file, or one test case:

```bash
npx playwright test tests/api/public/health.spec.ts --project=api-public
```

```bash
npx playwright test -g TC-HEALTH-04
```

## Adding a test

Write the test case in `docs/test/` first, then follow
[Adding a test case](design/design.md#adding-a-test-case).
