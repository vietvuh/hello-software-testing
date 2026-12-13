# FT-4 Landing page with top bar and welcome message

| Field | Value |
| --- | --- |
| Issue | [#12](https://github.com/vietvuh/hello-software-testing/issues/12) |
| Epic | EP-2 |
| Status | Done |
| Requirements | REQ-APP-11, 13, 14 ([docs/requirements](../../requirements/README.md)) |
| Area | frontend |

## Description

The landing page at `http://<frontend:port>/` has a top bar with a **Login** button and
shows the welcome message returned by `GET /backend/v0/hello`.

## Scope

1. Top bar (Material UI app bar) with the app title and a **Login** button.
2. Clicking **Login** navigates to `/#/login`.
3. On load, the page calls `GET <config.url>/backend/v0/hello` and shows the `message`.
4. Loading state while waiting; if the call fails, an alert on the page: "The welcome message is not available right now. Please try again later."
   The message is the page heading (DEC-28).

Out of scope: the login page content, signed-in view (Profile / Logout, greeting).

## Feature acceptance criteria

```gherkin
Scenario: Visitor sees the welcome message
  Given the backend returns 200 {"message": "Welcome to Hello Testing"} for /backend/v0/hello
  When a visitor opens http://<frontend:port>/
  Then the top bar shows a "Login" button
  And the page shows "Welcome to Hello Testing"

Scenario: Login button opens the login page
  Given a visitor is on the landing page
  When they click "Login"
  Then the URL is http://<frontend:port>/#/login

Scenario: Backend unavailable
  Given the backend cannot be reached or returns an error
  When a visitor opens the landing page
  Then the top bar and Login button are still shown
  And a friendly error message is shown instead of the welcome message
```

## Tasks

A small feature, so it breaks down directly into tasks.

| Task | Title | Depends on | Estimate | Status | Issue |
| --- | --- | --- | --- | --- | --- |
| [TK-54](FT-4-tasks/TK-54-landing-page.md) | Landing page: welcome message with loading and error states | TK-17, TK-18, TK-52 | M | Done | [#84](https://github.com/vietvuh/hello-software-testing/issues/84) |
| [TK-55](FT-4-tasks/TK-55-e2e-landing-page.md) | E2E tests: landing page | TK-41, TK-54 | M | Done | [#85](https://github.com/vietvuh/hello-software-testing/issues/85) |

## Test focus

- Unit: component tests for the message, loading and error states, part of TK-54.
- E2E (Playwright `@e2e`): [test design](../../test/FT-4/test-design.md) and its
  [test cases](../../test/FT-4/test-cases/) (TK-55).

## Dependencies

- FT-2 (frontend layout, config loading), FT-5 (Welcome API).
