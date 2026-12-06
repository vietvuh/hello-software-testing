# TK-14 Unit and component test setup

| Field | Value |
| --- | --- |
| Issue | [#35](https://github.com/vietvuh/hello-software-testing/issues/35) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-DEL-08 |
| Depends on | TK-12 |
| Estimate | M |

## Description

- `vitest.config.ts` (merged with Vite config): `jsdom`, `globals`, setup file,
  `@vitest/coverage-v8` with reporters `text`, `lcov`, `json-summary` and thresholds
  80% lines/statements/functions, 70% branches.
- `src/test/setup.ts`: jest-dom matchers, MSW server start/reset/close.
- `src/test/mocks/handlers.ts` and `server.ts`: MSW handlers for `GET /config.json`,
  `GET /backend/v0/hello`, `GET /backend/v0/greeting`.
- `src/test/utils.tsx`: `renderWithProviders()` wrapping Theme, Config, QueryClient and
  router (Auth0 state stubbed).

## Acceptance criteria

```gherkin
Scenario: Tests run
  When I run "pnpm test:ci"
  Then Vitest runs all *.test.ts(x) files once and writes coverage reports

Scenario: Coverage threshold
  Given coverage drops below a threshold
  When "pnpm test:ci" runs
  Then it fails

Scenario: Network is mocked
  Given a test renders a component that calls /backend/v0/hello
  Then the MSW handler answers and no real network call is made
  And an unhandled request fails the test
```
