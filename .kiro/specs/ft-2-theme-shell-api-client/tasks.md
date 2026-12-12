# Implementation Plan

## Overview

Build order: TK-16 (theme), TK-18 (API client and query client), TK-17 (shell, providers and
routes), because TK-17 mounts the theme provider and the Query_Client. Work stays inside
`frontend/`, apart from `docs/epics-and-stories/` status updates. Tasks marked `*` are
optional tests; each task lists the verification commands to run.

## Tasks

- [x] 1. TK-16: Material 3 theme
  - [x] 1.1 Install MUI, Emotion and Roboto
    - Run `npm view @fontsource/roboto version`, add a row for it to the Pinned versions table in `frontend/design/tech.md` (installed by TK-16), then install `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled` and `@fontsource/roboto` with `pnpm add --save-exact`
    - Run `pnpm check:pins`
    - _Requirements: 1.1_
  - [x] 1.2 Add theme tokens, theme and component overrides
    - Add `src/theme/tokens.ts` (seed color, light and dark `ColorRoles` from the Material Theme Builder, type scale, radii), `src/theme/theme.ts` (`createTheme` with `colorSchemes`, `cssVariables: true`, `typography`, `shape`) and `src/theme/components.ts` (rounded buttons, filled, tonal and outlined variants, elevated cards, M3 top app bar)
    - Add `src/theme/fonts.ts` importing the 300, 400, 500 and 700 weights from `@fontsource/roboto`; no third-party font host
    - _Requirements: 1.2, 1.3, 1.4, 1.5, 1.7_
  - [x] 1.3 Add `AppThemeProvider` and the jsdom `matchMedia` stub
    - Add `src/theme/AppThemeProvider.tsx` (`ThemeProvider` with `storageManager={null}` and `defaultMode="system"`, plus `CssBaseline`); verify against the MUI 9.6.0 typings and use a no-op storage manager if `null` is not accepted
    - Add `src/test/matchMedia.ts` (`setSystemColorScheme`) and install the stub in `src/test/setup.ts`, reset after each test
    - _Requirements: 1.6, 2.1, 2.2, 2.7_
  - [x] 1.4 Write unit tests for the tokens and theme
    - `src/theme/contrast.test.ts`: contrast ratio >= 4.5 for `onPrimary/primary`, `onSurface/surface` and `onError/error` in both schemes; seed color named; theme has light and dark schemes and `cssVariables`
    - Test that `AppThemeProvider` follows the system scheme (light and dark) and writes nothing to `localStorage`, `sessionStorage` or `document.cookie`
    - _Requirements: 1.2, 1.3, 1.4, 2.1, 2.2, 2.6, 2.7, 11.4_

- [x] 2. Checkpoint: theme works
  - Ensure `pnpm format:check`, `pnpm lint --max-warnings=0`, `pnpm typecheck`, `pnpm test:ci` and `pnpm check:pins` pass, ask the user if questions arise.

- [x] 3. TK-18: API client and query client
  - [x] 3.1 Install TanStack Query and add `ApiError`
    - Install `@tanstack/react-query` with `pnpm add --save-exact`; run `pnpm check:pins`
    - Add `src/api/ApiError.ts` (`ApiError extends Error` with `status`, `code`, error code constants)
    - _Requirements: 8.5, 9.7_
  - [x] 3.2 Implement the API client
    - Add `src/api/client.ts` with `joinUrl`, `createApiClient(backendUrl, fetchImpl)` and `get<T>(path, { token, signal })`: `Accept` header, optional bearer header, `AbortSignal` passed to `fetch`, parsed JSON on 2xx, typed `ApiError` for backend error bodies, unexpected bodies, invalid 2xx JSON and network failures, abort errors rethrown unchanged, no sign-out on 401
    - Add `src/api/useApiClient.ts` (memoized client for `useConfig().backendUrl`)
    - _Requirements: 7.1, 7.2, 7.3, 7.4, 7.5, 7.6, 7.7, 7.8, 8.1, 8.2, 8.3, 8.4, 8.5, 8.6, 8.7_
  - [x] 3.3 Write MSW tests for the API client
    - **Property 1: `joinUrl` leaves exactly one slash for any trailing-slash count (example table)**
    - **Property 3: every non-2xx or network failure rejects with `ApiError`, except aborts**
    - Cover the TK-18 scenarios "Uses the configured backend", "Error body is typed" (401 `ERR_TOKEN_REQUIRED`) and "Bearer token", plus: no header without a token, HTML error body, invalid 2xx JSON, `HttpResponse.error()`, abort, token not reused by a later call
    - **Validates: Requirements 7.1, 7.2, 8.1, 8.2, 8.4, 8.6, 11.3**
  - [x] 3.4 Implement the query client
    - Add `src/api/queryClient.ts` with `shouldRetry` and `createQueryClient()` (`staleTime` 60 000 ms, `retry: shouldRetry`, `refetchOnWindowFocus: false`); no feature queries
    - _Requirements: 9.1, 9.2, 9.3, 9.4, 9.6, 9.8_
  - [x] 3.5 Write tests for the query client
    - **Property 2: `shouldRetry` is false for 4xx and true for network and 5xx while `failureCount < 2` (example table)**
    - Check the defaults, that a failing 500 query is called 3 times and a 404 query once (retry delay 0), and that two factory calls return different instances
    - **Validates: Requirements 9.1, 9.2, 9.3, 9.4, 9.6, 11.3**

- [x] 4. Checkpoint: API client works
  - Ensure `pnpm format:check`, `pnpm lint --max-warnings=0`, `pnpm typecheck`, `pnpm test:ci` and `pnpm check:pins` pass, ask the user if questions arise.

- [x] 5. TK-17: App shell, providers and hash routes
  - [x] 5.1 Install React Router and add the shared components
    - Install `react-router` with `pnpm add --save-exact` (not `react-router-dom`); run `pnpm check:pins`
    - Add `src/components/ErrorBoundary/` (class boundary, `role="alert"` message without stack or error text, `console.error` on catch) and `src/components/LoadingState/` (`role="status"`, accessible name "Loading content"), each with an `index.ts`
    - _Requirements: 3.9, 5.1, 5.3, 5.4, 5.5, 6.6_
  - [x] 5.2 Add the pages, layout and top bar
    - Add `src/pages/` LandingPage ("Welcome"), LoginPage ("Login"), ProfilePage ("Profile") and NotFoundPage ("Not found"), each a heading only with no API or identity provider call
    - Add `src/layouts/AppLayout/` with `AppLayout.tsx` (`TopBar`, `<main>`, `ErrorBoundary key={pathname}`, `Suspense` with `LoadingState`, `Outlet`), `TopBar.tsx` (title as non-heading text, Login button linking to `/login`, M3 top app bar) and `ColorSchemeToggle.tsx` (`aria-label` "Switch to dark theme" or "Switch to light theme", keyboard operable, uses `useColorScheme`)
    - _Requirements: 2.3, 2.4, 2.5, 3.2, 3.3, 3.4, 3.5, 3.10, 4.1, 4.2, 4.3, 4.5, 4.6, 4.7, 5.2, 5.6_
  - [x] 5.3 Add the router, Providers and Auth placeholder, and wire the app
    - Add `src/app/router.tsx` (`routes` with lazy pages, `createAppRouter()` using `createHashRouter`) and `src/app/providers.tsx` (`ConfigProvider` > `AppThemeProvider` > `QueryClientProvider` > `RouterProvider`, one client and one router through `useState` initializers)
    - Change `App` to `App({ config })` rendering `Providers`, and `start()` to render `<App config={config} />`; keep the `ConfigErrorScreen` path unchanged
    - Replace `src/auth/.gitkeep` with `src/auth/README.md` describing where FT-8 adds `Auth0Provider`; do not install `@auth0/auth0-react`
    - Change the "Installed by" column of the `@auth0/auth0-react` row in `frontend/design/tech.md` from TK-17 to FT-8
    - _Requirements: 3.1, 3.6, 3.7, 3.8, 6.1, 6.2, 6.3, 6.4, 6.5, 6.7, 9.5_
  - [x] 5.4 Extend the test helper
    - Add `src/test/authStub.tsx` (signed out by default, no network, no `@auth0/auth0-react` import)
    - Extend `renderWithProviders` in `src/test/utils.tsx`: `ConfigProvider` > `AppThemeProvider` > `AuthStubProvider` > `QueryClientProvider` (fresh client, retries off) > router; options `config`, `route` (default `'/'`), `fullApp` (renders the real route tree through `createMemoryRouter(routes, …)`)
    - Reset `window.location.hash` after each test in `setup.ts`
    - _Requirements: 10.1, 10.2, 10.3, 10.4, 10.5, 10.6, 10.7_
  - [x] 5.5 Write component tests for the shell
    - **Property 4: every hash path renders exactly one `h1` inside `main`, below the top bar (example table)**
    - `AppLayout.test.tsx`: the four TK-17 route rows (`/`, `/login`, `/profile`, `/nope`) with `fullApp`; Login button navigates to `/login`; a throwing page keeps the top bar and recovers after navigation; the loading state shows while a lazy page is pending
    - `ColorSchemeToggle.test.tsx`: label per system scheme, click and keyboard switching, nothing written to storage or cookies
    - Tests for `ErrorBoundary`, `LoadingState`, each page (no `fetch` call), `router.test.tsx` (hash updates, back and forward), `providers.test.tsx` (one client across re-renders) and `test/utils.test.tsx` (defaults, `fullApp`, unhandled request fails)
    - Update `App.test.tsx` and `bootstrap.test.tsx`: valid config renders the shell with heading "Welcome"; bad config renders only the error screen
    - **Validates: Requirements 2.3, 2.4, 2.5, 3.1 to 3.10, 4.1 to 4.7, 5.1 to 5.6, 6.1, 6.4, 6.5, 9.5, 10.1 to 10.7, 11.1, 11.2**

- [x] 6. Checkpoint: shell works
  - Ensure `pnpm format:check`, `pnpm lint --max-warnings=0`, `pnpm typecheck`, `pnpm test:ci`, `pnpm build` and `pnpm check:pins` pass, ask the user if questions arise.

- [x] 7. Documentation, verification and backlog status
  - [x] 7.1 Update the frontend documentation
    - Update `frontend/README.md`, `frontend/design/design.md` (theme, routes, provider order with the FT-8 `Auth0Provider` position, API client, query defaults, the 401 sign-out moved to FT-12, the new `src/` files) and `frontend/design/tech.md` (Roboto row, notes); remove the "added by TK-16/17/18" markers that are now true
    - _Requirements: 11.6_
  - [x] 7.2 Run the full check chain on a clean copy
    - On a copy of `frontend/` without `node_modules`, run `pnpm install --frozen-lockfile`, `pnpm format:check`, `pnpm lint --max-warnings=0`, `pnpm typecheck`, `pnpm test:ci`, `pnpm build` and `pnpm check:pins`; confirm exit code 0, coverage thresholds met and lockfile unchanged
    - Confirm `git status` shows changes only under `frontend/`, `docs/epics-and-stories/` and `.kiro/specs/`
    - _Requirements: 11.5, 11.8_
  - [x] 7.3 Update backlog status for TK-16, TK-17 and TK-18
    - Set TK-16, TK-17 and TK-18 to `Done` in their task files (`docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/`) and in the FT-2 task table
    - _Requirements: 11.7_

- [x] 8. Final checkpoint - Ensure all tests pass
  - Ensure all tests pass, ask the user if questions arise.

## Notes

- Tasks marked with `*` are optional and can be skipped for a faster MVP, but the coverage thresholds from TK-14 must still be met.
- Each task references specific requirements for traceability.
- Property items are example tables, not generated tests (see the design).
- The Playwright cases TC-THEME-01 and 02 and TC-SHELL-01 to 05 are automated in TK-41 to TK-45, not here.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1"] },
    { "id": 1, "tasks": ["1.2"] },
    { "id": 2, "tasks": ["1.3"] },
    { "id": 3, "tasks": ["1.4"] },
    { "id": 4, "tasks": ["2"] },
    { "id": 5, "tasks": ["3.1"] },
    { "id": 6, "tasks": ["3.2"] },
    { "id": 7, "tasks": ["3.3", "3.4"] },
    { "id": 8, "tasks": ["3.5"] },
    { "id": 9, "tasks": ["4"] },
    { "id": 10, "tasks": ["5.1"] },
    { "id": 11, "tasks": ["5.2"] },
    { "id": 12, "tasks": ["5.3"] },
    { "id": 13, "tasks": ["5.4"] },
    { "id": 14, "tasks": ["5.5"] },
    { "id": 15, "tasks": ["6"] },
    { "id": 16, "tasks": ["7.1"] },
    { "id": 17, "tasks": ["7.2"] },
    { "id": 18, "tasks": ["7.3"] },
    { "id": 19, "tasks": ["8"] }
  ]
}
```
