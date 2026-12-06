# Epics and stories

The product backlog for the example app. It grows over time: new epics, features, stories
and tasks are added as the course example evolves, never rewritten in one go.

## Hierarchy

```text
Requirement (REQ-*, docs/requirements/)
   |
   v
Epic (EP-n)  ->  Feature (FT-n)  ->  Story (ST-n, with Acceptance Criteria)  ->  Task (TK-n)
                                         |
                                         '-> Test cases in docs/test/ (TC-<AREA>-nn)
```

- **Requirement**: what the product owner asked for, captured first in
  [docs/requirements/](../requirements/README.md). Every epic and feature lists the
  requirements it covers.
- **Epic**: a large business goal, delivered over several sprints.
- **Feature**: a shippable capability inside an epic.
- **Story**: one user-visible slice of a feature, small enough for one sprint, with testable
  Acceptance Criteria (Given/When/Then). No testable AC, no Ready story.
- **Task**: a technical step to deliver a story (code, test, CI, docs). A purely technical
  feature (no user-visible flow) breaks down directly into tasks, each with a description
  and acceptance criteria, e.g. FT-1.

## Folder layout

```text
docs/epics-and-stories/
  README.md                         this index
  _templates/                       epic.md, feature.md, story.md, task.md
  EP-<n>-<slug>/
    README.md                       the epic
    FT-<n>-<slug>.md                one file per feature (stories added inside or as ST files)
    FT-<n>-tasks/TK-<n>-<slug>.md   one file per task when a feature is broken down
```

Rules: IDs are global, never reused, never renumbered. Add new items at the end. Mark
dropped items `Status: Dropped` instead of deleting them, so test cases keep their links.

Statuses: `Draft` → `Ready` → `In progress` → `Done` (or `Dropped`).

## Epics

| ID | Epic | Description | Features | Status |
| --- | --- | --- | --- | --- |
| [EP-1](EP-1-initialize-project-structure/README.md) | Initialize project structure | Set up the backend (Go + Echo) and frontend (React + Material UI) projects, their API spec, CI checks and Docker image builds, and the Auth0 application, so every later feature starts from a working, tested, deployable skeleton. | FT-1, FT-2, FT-3 | Draft |
| [EP-2](EP-2-landing-page/README.md) | Landing page | Give every visitor a landing page with a top bar and a Login button, showing the welcome message served by the backend Welcome API. After login, it greets the user by name and the top bar shows Profile and Logout. | FT-4, FT-5, FT-12 | Draft |
| [EP-3](EP-3-environment-and-deployment/README.md) | Environment and deployment | Provide the environments the app runs in. For now local only: Docker Compose runs frontend and backend, and the Playwright and k6 tests run locally against it. | FT-6, FT-7 | Draft |
| [EP-4](EP-4-authentication-and-authorization/README.md) | Authentication and authorization | Users sign in through Auth0 (Authorization Code flow with PKCE, tokens in memory), are signed in again automatically while their Auth0 session lasts, and the backend verifies every private API token with Auth0. | FT-8, FT-9, FT-13 | Draft |
| [EP-5](EP-5-profile-page/README.md) | Profile page | Signed-in users see their user information from the Auth0 JWT on the Profile page; visitors who open it are redirected to the Login page. | FT-10, FT-11 | Draft |

## Features

| ID | Feature | Epic | Status |
| --- | --- | --- | --- |
| [FT-1](EP-1-initialize-project-structure/FT-1-backend-application-layout.md) | Backend application layout | EP-1 | Draft |
| [FT-2](EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) | Frontend application layout | EP-1 | Draft |
| [FT-3](EP-1-initialize-project-structure/FT-3-auth0-application-setup.md) | Auth0 application setup | EP-1 | Draft |
| [FT-4](EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md) | Landing page with top bar and welcome message | EP-2 | Draft |
| [FT-5](EP-2-landing-page/FT-5-backend-welcome-api.md) | Backend Welcome API | EP-2 | Draft |
| [FT-6](EP-3-environment-and-deployment/FT-6-local-environment-docker-compose.md) | Local environment with Docker Compose | EP-3 | Draft |
| [FT-7](EP-3-environment-and-deployment/FT-7-run-tests-locally.md) | Run tests locally against the Compose stack | EP-3 | Draft |
| [FT-8](EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) | Frontend login with Auth0 (Authorization Code + PKCE) | EP-4 | Draft |
| [FT-9](EP-4-authentication-and-authorization/FT-9-backend-jwt-verification.md) | Backend JWT verification with Auth0 | EP-4 | Draft |
| [FT-10](EP-5-profile-page/FT-10-profile-access-guard.md) | Profile access guard | EP-5 | Draft |
| [FT-11](EP-5-profile-page/FT-11-profile-user-information.md) | Show user information from the JWT | EP-5 | Draft |
| [FT-12](EP-2-landing-page/FT-12-signed-in-landing-page.md) | Signed-in landing page with personal greeting | EP-2 | Draft |
| [FT-13](EP-4-authentication-and-authorization/FT-13-silent-login.md) | Silent login with an existing Auth0 session | EP-4 | Draft |

## Not yet defined

Known from the product spec ([product.md](../../.kiro/steering/product.md)), to be added
as epics later: Playwright functional and E2E suites, k6 performance tests, and non-local environments (later features of EP-3).
