# Playwright: product

Why this repository uses [Playwright](https://playwright.dev), what it covers and what it
leaves out. Companion documents: [tech.md](tech.md) (stack and tooling) and
[design.md](design.md) (project layout and how to add a test).

## Purpose

Playwright is the last two links of the chain this repository teaches:

```text
Requirement -> Epic -> Feature -> Story (AC) -> Task -> Test case -> Automated test -> CI run
                                                                     ^^^^^^^^^^^^^^
```

It turns the test cases in [`docs/test/`](../../docs/test/) into code. Students should be
able to open a test case, find its automated test by ID, and read it on a slide. When a
choice is between "cleverer automation" and "a clearer example", choose the clearer example.

## Two suites

| Suite                | Tests                                        | How                                    | Browser | Tag    |
| -------------------- | -------------------------------------------- | -------------------------------------- | ------- | ------ |
| **Functional (API)** | The backend                                  | Calls the REST API over HTTP           | No      | `@api` |
| **E2E (UI)**         | The frontend with the real backend and Auth0 | Runs user journeys through the web app | Yes     | `@e2e` |

Each suite has two groups:

- **Public**: needs no credentials (health, welcome message, not-found handling, the visitor
  view, and checks that a call without a valid token gets `401`).
- **Secured**: needs a signed-in user (a JWT access token for API tests, a browser session
  for E2E tests).

## Backend: functional tests

- Black box, designed from [`backend/api/openapi.yaml`](../../backend/api/openapi.yaml) and
  the API contract in [product.md](../../.kiro/steering/product.md), never from the Go code.
- Assert status codes, JSON field names (`message`, `error-code`, `error-message`), error
  codes and messages exactly.
- Cover: `/backend/v0/health`, `/hello`, `/greeting`, not-found handling and CORS.

## Frontend: end-to-end tests

- Through the browser, the way a user sees the app: landing, login, profile, logout, silent
  login and the profile access guard.
- Locate elements by role and accessible name, not by CSS classes or DOM structure.
- Error views may stub the backend with `page.route`; say so in the test case.

## Out of scope

| Not covered by Playwright                                                                        | Covered by                                               |
| ------------------------------------------------------------------------------------------------ | -------------------------------------------------------- |
| Unit tests of Go handlers, middleware and React components                                       | `go test` in `backend/`, Vitest in `frontend/`           |
| Negative token cases that need a forged token (expired, wrong audience or issuer, bad signature) | Backend unit tests with local keys                       |
| Performance tests                                                                                | Grafana k6 in `test/grafana-k6/`                         |
| Load or security testing against a deployed environment                                          | Not planned; run only against local or test environments |

## Users

- **Students and lecturer**: read the tests next to the test cases.
- **Developers**: run a suite locally before opening a pull request.
- **CI** (planned, not yet built): API tests on every pull request, E2E on merge or
  nightly.

## Success criteria

- Every automated test names its test case ID, and
  [test-cases/](../test-cases/README.md) shows which cases are automated.
- A public-only run works with no credentials at all.
- A red run points to a test case, a story and an Acceptance Criterion.

## Requirements covered

REQ-TST-03, REQ-TST-04, REQ-TST-07, REQ-TST-08, REQ-TST-09, REQ-DEL-10 and REQ-PRC-01, see
[docs/requirements/](../../docs/requirements/README.md).
