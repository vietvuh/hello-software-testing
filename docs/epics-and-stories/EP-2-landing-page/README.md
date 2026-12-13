# EP-2 Landing page

| Field | Value |
| --- | --- |
| Issue | [#5](https://github.com/vietvuh/hello-software-testing/issues/5) |
| Status | Draft |
| Requirements | REQ-APP-01, 03, 09 (partly), 11, 13, 14, 16, 17, 24 ([docs/requirements](../../requirements/README.md)) |
| Owner | Viet (PO) |

## Goal

Any visitor opening the app sees a landing page with a top bar and a Login button, and a
welcome message that comes from the backend. This is the first end-to-end slice: browser,
frontend, backend and their contract.

## Scope

- In: landing page with top bar and Login button (frontend), `GET /backend/v0/hello`
  (backend), calling the API and showing its message.
- Out: the login flow itself (EP-4) and the Profile page (EP-5).
- Added later: the signed-in view with personal greeting and Profile / Logout buttons
  (FT-12).

## Features

| ID | Feature | Status | Issue |
| --- | --- | --- | --- |
| [FT-4](FT-4-landing-page-top-bar-and-welcome.md) | Landing page with top bar and welcome message | Done   | [#12](https://github.com/vietvuh/hello-software-testing/issues/12) |
| [FT-5](FT-5-backend-welcome-api.md) | Backend Welcome API | Done   | [#13](https://github.com/vietvuh/hello-software-testing/issues/13) |
| [FT-12](FT-12-signed-in-landing-page.md) | Signed-in landing page with personal greeting | In progress | [#20](https://github.com/vietvuh/hello-software-testing/issues/20) |

## Risks and non-functional needs

- The landing page is the busiest page: `/hello` must stay fast under load
  (proposed p95 < 500 ms, error rate < 1%, checked with k6).
- Backend down or slow must not leave a blank page.

## Test strategy

- Unit: handler and component tests.
- API (Playwright `@api`): `/hello` contract, wrong method → 404.
- E2E (Playwright `@e2e`): open `/`, see the top bar, Login button and welcome message.
- Performance (k6): load profile on `/hello`.
