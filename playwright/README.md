# Playwright tests

Functional (API) tests for the backend and end-to-end (UI) tests for the whole app, written
with [Playwright](https://playwright.dev) and TypeScript.

> **Status:** scaffold with lint and format (TK-33, TK-34), the public API tests for health
> (TK-35, TK-36), not-found paths and methods (TK-37, TK-38) and CORS (TK-39, TK-40), the E2E tests for FT-2 and FT-4 (TK-41 to
> TK-45, TK-55), the greeting API tests (TK-57) and the login and logout tests (TK-59).
> The signed-in landing page (TK-61, TK-63) and the profile access guard (TK-65) are covered too.
> Still to come: the E2E tests of the profile page content.

## Purpose

This folder turns the test cases in [`docs/test/`](../docs/test/) into automated tests, so a
student can follow one behaviour from Acceptance Criteria to test case to code. See
[design/product.md](design/product.md).

| Suite            | What it checks                    | Browser? | Run command        |
| ---------------- | --------------------------------- | -------- | ------------------ |
| Functional (API) | The backend's REST API            | No       | `npm run test:api` |
| E2E (UI)         | User journeys through the web app | Yes      | `npm run test:e2e` |

Each suite has **public** tests (no credentials) and **secured** tests (signed-in user).

## What is where

| Path                                   | Contents                                                                                            |
| -------------------------------------- | --------------------------------------------------------------------------------------------------- |
| [design/product.md](design/product.md) | Why Playwright, what it covers for backend and frontend                                             |
| [design/tech.md](design/tech.md)       | Stack, environment variables, configuration, lint and formatting                                    |
| [design/design.md](design/design.md)   | Project layout, authentication, shared code, how to add a test                                      |
| [test-cases/](test-cases/README.md)    | Which test case is automated where                                                                  |
| `src/`                                 | Shared code: `config/`, `auth/`, API clients and fixtures, UI fixtures, Page Objects and assertions |
| `tests/`                               | `setup/`, `api/{public,secured}/`, `e2e/{public,secured}/`; one spec file per resource or page      |
| `test-data/`                           | Static files: `config/valid.json`, the config the E2E tests stub                                    |

## Build

You need Node.js 26 LTS (`.nvmrc` pins it; run `nvm use`).

```bash
cd playwright && npm ci
```

Check that the configuration loads and the types are correct:

```bash
npx playwright test --list --pass-with-no-tests
npm run typecheck
```

Without spec files, plain `npx playwright test --list` exits 1 with "No tests found". The
`--pass-with-no-tests` flag makes the empty suite exit 0. A broken configuration still fails
with its own error message.

`TC-CORS-05` (`cors-origins.spec.ts`) and `TC-HELLO-02` to `04` (`hello.spec.ts`) build and
start a second backend with their own settings, so they need Go (the version in
`backend/go.mod`, or a newer Go that may download it). Without Go these tests are skipped; when
`CI` is set they fail instead.

The other CORS tests expect the backend's default `CORS_ALLOWED_ORIGINS=http://localhost:5173`.

The running backend needs `AUTH0_DOMAIN` and `AUTH0_AUDIENCE` to start. For the public tests,
the greeting ones included, the placeholders of `backend/.env.example` are enough: every token
they send is rejected.

The secured API tests (`npm run test:api`) log in to Auth0 first. They need `AUTH0_DOMAIN`,
`AUTH0_CLIENT_ID` (a Single Page Application), `AUTH0_AUDIENCE`, `AUTH0_TEST_USERNAME` and
`AUTH0_TEST_PASSWORD`, the callback URL `<APP_BASE_URL>/` allowed in that application, and a
backend set to the same tenant and audience. The frontend does not have to run
([how the login works](design/design.md#authentication)).

A `.env` file is optional. Public tests use the defaults (frontend `http://localhost:5173`,
backend `http://localhost:8000`). To change them or to run the secured tests:

```bash
cp .env.example .env
```

Fill in the Auth0 values only for the secured tests; never commit `.env`.

## Prerequisites for E2E tests

E2E tests drive a real Chromium browser, so each machine needs this once. API tests need no
browser. In `playwright/`, after `npm ci`:

1. Download the browser:

   ```bash
   npx playwright install chromium
   ```

2. On Linux, including WSL, also install the system libraries the browser needs. This uses
   `apt` and asks for your `sudo` password; it supports Debian and Ubuntu.

   ```bash
   npx playwright install-deps chromium
   ```

Run both again after upgrading `@playwright/test`, because a new version can need a new
browser build.

### Firefox and WebKit

Only the [silent-login tests](#e2e-tests-for-silent-login) also run in Firefox and WebKit,
because cookie rules differ per browser. Skip this if you run Chromium only
(`npm run test:e2e`). Otherwise, `npm test` needs all three browsers.

1. Download the browsers. These are Playwright's own builds: a Firefox or Safari you installed
   yourself is not used.

   ```bash
   npx playwright install firefox webkit
   ```

2. On Linux, including WSL, install their system libraries:

   ```bash
   sudo npx playwright install-deps firefox webkit
   ```

### Browser does not start

Every E2E test fails within milliseconds with:

```text
browserType.launch: Target page, context or browser has been closed
... error while loading shared libraries: libnspr4.so: cannot open shared object file
```

The system libraries are missing (the library named can differ, for example `libnss3.so` or
`libasound.so.2`). Run step 2.

## Lint and format

ESLint (`eslint.config.mjs`) and Prettier (`.prettierrc`, `.prettierignore`, `.editorconfig`)
keep the code consistent.

| Command                | Does                                                         |
| ---------------------- | ------------------------------------------------------------ |
| `npm run check`        | Format check, lint and type check; run before a pull request |
| `npm run lint`         | ESLint, a warning fails                                      |
| `npm run lint:fix`     | ESLint with automatic fixes                                  |
| `npm run format`       | Rewrites files with Prettier                                 |
| `npm run format:check` | Fails when a file is not formatted                           |

## Run

Start the app first, from the repository root:

```bash
docker compose up --build
```

`docker-compose.yml` is delivered by FT-6. Until then, start the backend on its own as
described in [backend/README.md](../backend/README.md); that is enough for the public API
tests.

Then, in `playwright/`:

| Command                   | Runs                       | Needs                        |
| ------------------------- | -------------------------- | ---------------------------- |
| `npm run test:api:public` | Public API tests           | Backend                      |
| `npm run test:api`        | All API tests              | Backend, frontend, test user |
| `npm run test:e2e:public` | Visitor journeys           | Backend, frontend            |
| `npm run test:e2e`        | All E2E tests              | Backend, frontend, test user |
| `npm test`                | Everything                 | Backend, frontend, test user |
| `npm run report`          | Opens the last HTML report | A previous run               |

### First test

The first test is `TC-HEALTH-04` in `tests/api/public/health.spec.ts`. Start the backend on
port 8000, then:

```bash
cd playwright && npm run test:api:public
```

It needs no `.env` file and no credentials: the defaults point at `http://localhost:8000`.

One file, or one test case:

```bash
npx playwright test tests/api/public/health.spec.ts --project=api-public
```

```bash
npx playwright test -g TC-HEALTH-04
```

### E2E tests for config.json

`tests/e2e/public/config.spec.ts` and `config-errors.spec.ts` (TC-CONFIG-01 to 09) need only
the frontend: no backend, no credentials, no `.env`. With it running on port 5173:

```bash
npm run test:e2e:public
```

### E2E tests for the landing page, app shell and theme

`tests/e2e/public/landing.spec.ts` (TC-LAND-01 to 07), `app-shell.spec.ts` (TC-SHELL-01 to 05)
and `theme.spec.ts` (TC-THEME-01) stub `GET /backend/v0/hello`, so they also need only the
frontend and run with the same command. TC-THEME-02 is `Blocked`.

### E2E tests for login and logout

`tests/e2e/public/login.spec.ts` (TC-LOGIN-01 to 08) stubs Auth0, the backend and
`config.json`, so it needs only the frontend.

`tests/e2e/secured/login.spec.ts` (TC-LOGIN-09 to 11, TC-LOGOUT-01, 02) logs in on the real
tenant through the app. It needs the frontend with its real `config.json`, the backend, the
`AUTH0_*` values in `.env`, and in Auth0: `<APP_BASE_URL>/` as callback and logout URL, and
**Allow Offline Access** on the API.

```bash
npx playwright test tests/e2e/secured/login.spec.ts --project=e2e-auth
```

### E2E tests for silent login

`tests/e2e/public/silent-login.spec.ts` (TC-SILENT-01 to 09) stubs Auth0;
`tests/e2e/secured/silent-login.spec.ts` (TC-SILENT-10 to 14) uses the real tenant, which also
needs `<APP_BASE_URL>` as **Allowed Web Origin**. The frontend must include TK-60: rebuild a
Docker Compose stack with `docker compose up -d --build frontend`.

Both files also run in Firefox and WebKit, which need a download once (and on Linux
`sudo npx playwright install-deps firefox webkit`):

```bash
npx playwright install firefox webkit
```

```bash
npm run test:e2e:browsers
```

### E2E tests for the signed-in landing page

`tests/e2e/public/signed-in-landing.spec.ts` (TC-LAND-08 to 15) stubs Auth0, `/greeting` and
the rest, so it needs only the frontend. `tests/e2e/secured/signed-in-landing.spec.ts`
(TC-LAND-16 to 18) uses the real tenant and backend. The frontend must include TK-62.

## Adding a test

Write the test case in `docs/test/` first, then follow
[Adding a test case](design/design.md#adding-a-test-case).
