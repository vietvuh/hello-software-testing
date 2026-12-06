# FT-4 Landing page with top bar and welcome message

| Field | Value |
| --- | --- |
| Issue | [#12](https://github.com/vietvuh/hello-software-testing/issues/12) |
| Epic | EP-2 |
| Status | Draft |
| Requirements | REQ-APP-11, 13, 14 ([docs/requirements](../../requirements/README.md)) |
| Area | frontend |

## Description

The landing page at `http://<frontend:port>/` has a top bar with a **Login** button and
shows the welcome message returned by `GET /backend/v0/hello`.

## Scope

1. Top bar (Material UI app bar) with the app title and a **Login** button.
2. Clicking **Login** navigates to `/#/login`.
3. On load, the page calls `GET <config.url>/backend/v0/hello` and shows the `message`.
4. Loading state while waiting, and an error message if the call fails.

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

## Candidate stories

- Top bar with Login button.
- Show welcome message from the Welcome API (with loading and error states).

## Test focus

- E2E happy path with role locators (`getByRole('button', { name: 'Login' })`).
- Error path by stubbing the API (Playwright `page.route`).
- Uses the backend URL from `config.json`, not a hard-coded host.

## Dependencies

- FT-2 (frontend layout, config loading), FT-5 (Welcome API).
