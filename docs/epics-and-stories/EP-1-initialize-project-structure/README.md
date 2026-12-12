# EP-1 Initialize project structure

| Field | Value |
| --- | --- |
| Issue | [#4](https://github.com/vietvuh/hello-software-testing/issues/4) |
| Status | In progress |
| Requirements | REQ-APP-10, 12, 20, 24; REQ-DEL-01 to 04, 06 to 09; REQ-NFR-02, 04; REQ-CON-01 to 04, 06; REQ-TST-03, 04, 08, 09 ([docs/requirements](../../requirements/README.md)) |
| Owner | Viet (PO) |

## Goal

Every later feature starts from a working skeleton: a Go + Echo backend and a React +
Material UI frontend that build, pass unit tests and lint in CI on every pull request,
publish Docker images to GitHub Packages on merge to `main`, and can log users in through
an Auth0 application. A Playwright project with an agreed layout is ready for functional and
E2E tests.

## Scope

- In: backend and frontend tech stack definitions, project layouts, OpenAPI spec for all
  listed APIs, PR checks and image builds for each app, Auth0 tenant setup, Playwright
  project layout with one sample API test, FT-1's functional API tests and FT-2's E2E tests.
- Out: business features (landing page content, greeting, profile), Docker Compose, the
  other Playwright test suites and k6. These come in later epics.

## Features

| ID | Feature | Status | Issue |
| --- | --- | --- | --- |
| [FT-1](FT-1-backend-application-layout.md) | Backend application layout | In progress | [#9](https://github.com/vietvuh/hello-software-testing/issues/9) |
| [FT-2](FT-2-frontend-application-layout.md) | Frontend application layout | Draft | [#10](https://github.com/vietvuh/hello-software-testing/issues/10) |
| [FT-3](FT-3-auth0-application-setup.md) | Auth0 application setup | In progress | [#11](https://github.com/vietvuh/hello-software-testing/issues/11) |
| [FT-14](FT-14-playwright-project-layout.md) | Playwright project initialization and layout | In progress | [#53](https://github.com/vietvuh/hello-software-testing/issues/53) |

## Risks and non-functional needs

- A merge to `main` with failing unit tests or lint errors breaks the teaching story:
  PR checks must be required status checks (branch protection).
- Secrets (Auth0 settings that are private, registry credentials) must never land in git.
- Images must be reproducible and tagged with the commit SHA for traceability.

## Test strategy

- CI itself is the test: open a PR with a failing unit test or lint error and confirm the
  merge is blocked; merge a clean PR and confirm the images appear with SHA and `latest`.
- Contract: the OpenAPI spec is the reference for the Playwright API tests in later epics.
