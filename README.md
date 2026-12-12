# hello-software-testing

Example project for the guest talk **"Software Testing in Industry"**, given to students of
RMIT's *Software Engineering Fundamentals for IT* course (Hanoi and Saigon South campuses).

## Guest talk

The talk outline, with its agenda, learning goals, examples and demo plan, is in
[docs/talk/software-testing-in-industry-guest-talk.md](docs/talk/software-testing-in-industry-guest-talk.md).
The talk runs 60 minutes: testing in the Agile delivery flow, test design and test cases,
then automation with Playwright and k6. This repository is the demo it uses.

## Why this repository exists

The course teaches the software development lifecycle (Agile and Waterfall), requirements,
UML modelling, design, testing and maintenance. The talk zooms in on testing and shows that,
in a Scrum team, testing happens at every stage, not only after coding.

This repository is the running example for the talk. It is a small but real application,
built and tested the way an industry team would do it, so students can follow one feature
all the way:

1. **Requirements to backlog.** Epics and features are designed, then broken down into
   stories and tasks, each story with testable Acceptance Criteria (AC).
2. **Test design.** Test scenarios are derived top-down from features, and test cases
   bottom-up from each ticket's AC, using standard techniques (equivalence partitioning,
   boundary values, decision tables, state transitions).
3. **Automation.**
   - Functional tests (API calls) and E2E tests (full flow, UI to backend) with
     [Playwright](https://playwright.dev).
   - Performance tests with [Grafana k6](https://grafana.com/docs/k6/).
4. **CI.** Unit tests, static analysis and image builds run in GitHub Actions; a red check
   blocks the merge.

## The example application

A "hello" app with a React frontend, a Go backend, and [Auth0](https://auth0.com) as the identity provider (OIDC).

| Page / API | Public? | What it does |
| --- | --- | --- |
| Landing page `/` | yes | Calls `GET /backend/v0/hello` and shows the welcome message. After login it calls `GET /backend/v0/greeting` and shows "Hello &lt;user&gt;" instead. |
| Login page `/#/login` | yes | "Login" button that redirects to Auth0 (OIDC Authorization Code flow with PKCE). |
| Profile page `/#/profile` | after login | Shows the user information from the Auth0 ID token (JWT). |
| `GET /backend/v0/hello` | yes | `200 {"message": "Welcome to <NAME from env>"}` |
| `GET /backend/v0/greeting` | no | `200 {"message": "Hello <name from the Auth0 JWT>"}`, or `401` with `ERR_TOKEN_REQUIRED` / `ERR_ILLEGAL_TOKEN` |
| `GET /backend/v0/health` | yes | Health check |
| anything else under `/backend/*` | — | `404 {"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}` |

Full behaviour is in [`.kiro/steering/product.md`](.kiro/steering/product.md) and the
design in [`.kiro/steering/design.md`](.kiro/steering/design.md).

## Tech stack

| Area | Choice |
| --- | --- |
| Backend | Go, [Echo](https://echo.labstack.com) |
| Frontend | ReactJS, Material UI |
| Identity provider | Auth0 (OIDC, Authorization Code flow with PKCE) |
| Packaging | Docker images, published to GitHub Packages (ghcr.io) |
| Local run | Docker Compose: frontend on port 5173, backend on port 8000 |
| CI | GitHub Actions |
| Functional and E2E tests | Playwright, see [playwright/](playwright/README.md) |
| Performance tests | Grafana k6 |

## Repository layout

```text
.kiro/
  specs/                 feature specifications (requirements, design, tasks per feature)
  steering/              product.md, tech.md, design.md: project-wide context for agents
.github/workflows/       CI: backend-pr, backend-build, frontend-pr, frontend-build
docs/
  talk/                  the guest talk outline
  requirements/          requirements, decisions and open questions (before epics)
  references/            external guides used as design references (e.g. Auth0 setup)
  epics-and-stories/     epics, features, stories and tasks
  design/                high level design
  test/                  test plans and test cases, traced to features and AC
backend/                 Go + Echo service: README, design/ (product, tech, design), api/, Dockerfile
frontend/                React + Material UI app: README, design/ (product, tech, design), Dockerfile
playwright/              functional (API) and E2E tests: README, design/, test-cases/
test/
  grafana-k6/            performance tests
  README.md              purpose of the test folder
docker-compose.yml       runs frontend (5173) and backend (8000) locally
AGENTS.md                layout, rules and purpose for AI coding agents
```

Most of these folders are still to be built. See [AGENTS.md](AGENTS.md) for the rules every
change follows.

## Status

Work in progress. This first step adds the README, AGENTS.md and the Kiro steering files.
Backend, frontend, tests and CI come next, one feature at a time.

## License

[Apache 2.0](LICENSE)
