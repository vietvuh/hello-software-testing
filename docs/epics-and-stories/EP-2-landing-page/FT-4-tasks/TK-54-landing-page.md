# TK-54 Landing page: welcome message with loading and error states

| Field | Value |
| --- | --- |
| Issue | [#84](https://github.com/vietvuh/hello-software-testing/issues/84) |
| Feature | [FT-4](../FT-4-landing-page-top-bar-and-welcome.md) |
| Status | Done |
| Requirements | REQ-APP-11, REQ-APP-13, REQ-APP-14 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-17, TK-18, TK-52 (only for running against the real backend) |
| Estimate | M |

## Description

Replace the placeholder landing page with the message from `GET /backend/v0/hello` (DEC-28).
The top bar with **Login** already exists (TK-17) and does not change.

Frontend task: work only in `frontend/`, following
[frontend/design/](../../../../frontend/design/).

- `features/welcome/`: a query `['hello']` using `useApiClient()` with no token, keeping the
  default retry rules.
- The message is the page heading (`h1`), rendered as plain text.
- While loading, show `LoadingState` (role `status`).
- On any failure, including a `200` answer whose `message` is missing, not a string or blank,
  show a Material UI `Alert` (role `alert`) with exactly:
  "The welcome message is not available right now. Please try again later."
  Show no status code, error code or response text.
- Component tests with MSW for message, loading and error states.
- Update `frontend/design/`.

The existing E2E tests expect the placeholder heading "Welcome", so they fail once this is in.
[TK-55](TK-55-e2e-landing-page.md) updates them: merge both together.

## Acceptance criteria

```gherkin
Scenario: Visitor sees the welcome message
  Given the backend returns 200 {"message": "Welcome to Hello Testing"} for /backend/v0/hello
  When a visitor opens the landing page
  Then the page heading is "Welcome to Hello Testing"
  And the top bar shows "Login"

Scenario: Loading
  Given the backend has not answered yet
  Then a loading indicator is shown, with the top bar

Scenario: Backend unavailable
  Given the backend cannot be reached or returns an error status
  When a visitor opens the landing page
  Then an alert says "The welcome message is not available right now. Please try again later."
  And the top bar and Login button are still shown

Scenario: Unusable answer
  Given the backend returns 200 without a non-blank "message" string
  Then the same alert is shown

Scenario: Recovery
  Given the alert is shown and the backend works again
  When the visitor reloads the page
  Then the welcome message is shown

Scenario: Configured backend URL
  Given config.json names a backend URL
  When the landing page loads
  Then it calls <backendUrl>/backend/v0/hello without an Authorization header

Scenario: Message is plain text
  Given the message contains HTML markup
  Then the markup is shown as text and not run

Scenario: Login button opens the login page
  When a visitor clicks "Login" on the landing page
  Then the URL ends with /#/login

Scenario: Quality gate
  When I run the lint, type check and unit tests in frontend/
  Then they pass
```

## Test cases

Automated by [TK-55](TK-55-e2e-landing-page.md) ([test design](../../../test/FT-4/test-design.md)):

- [TC-LAND-01](../../../test/FT-4/test-cases/TC-LAND-01-TK-54-visitor-sees-welcome.md)
- [TC-LAND-02](../../../test/FT-4/test-cases/TC-LAND-02-TK-54-loading-state.md)
- [TC-LAND-03](../../../test/FT-4/test-cases/TC-LAND-03-TK-54-backend-error.md)
- [TC-LAND-04](../../../test/FT-4/test-cases/TC-LAND-04-TK-54-unusable-response.md)
- [TC-LAND-05](../../../test/FT-4/test-cases/TC-LAND-05-TK-54-reload-recovers.md)
- [TC-LAND-06](../../../test/FT-4/test-cases/TC-LAND-06-TK-54-calls-configured-backend.md)
- [TC-LAND-07](../../../test/FT-4/test-cases/TC-LAND-07-TK-54-markup-shown-as-text.md)

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked
