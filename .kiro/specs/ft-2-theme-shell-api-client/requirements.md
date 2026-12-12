# Requirements Document

## Introduction

This spec covers TK-16 (Material 3 theme with MUI), TK-17 (App shell, providers and hash
routes) and TK-18 (API client and query client) of FT-2 Frontend application layout. It
builds on the scaffold (TK-11, TK-12), the test setup (TK-14) and the runtime configuration
(TK-15), which already exist: `ConfigProvider` and `useConfig()` in `src/config/`, MSW 3 in
`src/test/mocks/`, and a first `renderWithProviders()` in `src/test/utils.tsx` that wraps
only the `ConfigProvider`. Task sources:
`docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-16`, `TK-17` and
`TK-18`. Backlog requirements covered: REQ-NFR-04 (TK-16), REQ-APP-11 (TK-17) and
REQ-APP-12 (TK-18).

Scope boundaries:

- The pages are placeholders with a heading only. The landing page calls no API (FT-4 adds
  `/hello`), and Login and Profile have no auth behaviour (FT-8, FT-10).
- `Auth0Provider` is **not** mounted in this spec. TK-17 creates an `src/auth/` placeholder
  where FT-8 adds it. Tests stub Auth0 state.
- Playwright E2E cases (TC-THEME-01 and 02, TC-SHELL-01 to 05) are designed in
  `docs/test/FT-2/` and automated in TK-41 to TK-45. They are out of scope here. This spec
  covers the unit and component tests that ship with the code.
- Work stays inside `frontend/`, apart from `docs/epics-and-stories/` status updates.

## Glossary

- **Frontend_Project**: the application in `frontend/`.
- **Theme_Tokens**: `src/theme/tokens.ts`, the Material 3 color roles (light and dark), type scale and corner radii.
- **App_Theme**: the MUI theme created in `src/theme/theme.ts` from the Theme_Tokens with `createTheme`, using color schemes and CSS variables.
- **Component_Overrides**: `src/theme/components.ts`, the Material 3 style overrides for MUI components.
- **Color_Scheme_Toggle**: the control in the Top_Bar that switches between the light and dark color schemes.
- **Providers**: the component in `src/app/providers.tsx` that nests the application providers.
- **Router**: the React Router hash router created in `src/app/router.tsx`.
- **App_Layout**: the layout in `src/layouts/AppLayout/` that renders the Top_Bar and an `<Outlet/>`.
- **Top_Bar**: the Material 3 top app bar inside the App_Layout.
- **Page**: one of LandingPage, LoginPage, ProfilePage or NotFoundPage, each lazy-loaded.
- **Error_Boundary**: `src/components/ErrorBoundary/`, which catches rendering errors below it.
- **Loading_State**: `src/components/LoadingState/`, the placeholder shown while a lazy Page loads.
- **Auth_Placeholder**: the `src/auth/` folder entry reserved for the `Auth0Provider` that FT-8 adds.
- **Api_Client**: `src/api/client.ts`, the thin `fetch` wrapper for backend calls.
- **Api_Error**: the typed error class thrown by the Api_Client, with `status`, `code` and `message`.
- **Query_Client**: the TanStack Query `QueryClient` created in `src/api/queryClient.ts`.
- **Backend_Error_Body**: the JSON error body of the backend, `{ "error-code": string, "error-message": string }`.
- **Test_Helper**: `renderWithProviders()` in `src/test/utils.tsx`.
- **Auth_Stub**: a test-only stand-in for the Auth0 state (signed out by default) used by the Test_Helper.
- **Exact_Version**: a version string without `^` or `~`, listed in the Pinned versions table of `frontend/design/tech.md`.

## Requirements

### Requirement 1: Material 3 theme tokens and theme (TK-16)

**User Story:** As a student reading the code, I want one Material 3 theme built from named tokens, so that every component gets the same colors, type scale and shapes.

#### Acceptance Criteria

1. THE Frontend_Project SHALL list `@mui/material`, `@mui/icons-material`, `@emotion/react`, `@emotion/styled` and a Roboto font package as dependencies with Exact_Versions that match the Pinned versions table.
2. THE Theme_Tokens SHALL define the Material 3 color roles for a light scheme and a dark scheme, the Material 3 type scale, and the corner radii.
3. THE Theme_Tokens SHALL name the seed color that the color roles were generated from.
4. THE App_Theme SHALL be created with `createTheme` using `colorSchemes` for light and dark, `cssVariables: true`, `typography` and `shape` from the Theme_Tokens.
5. THE Component_Overrides SHALL give MUI buttons rounded corners, SHALL style the filled, tonal and outlined button variants, and SHALL give cards an elevated style.
6. WHEN the app renders, THE Frontend_Project SHALL apply the App_Theme to all MUI components through a `ThemeProvider` and `CssBaseline`.
7. THE Frontend_Project SHALL load the Roboto font files from the bundled package and SHALL NOT request fonts from a third-party host.

### Requirement 2: Light and dark color schemes (TK-16)

**User Story:** As a visitor, I want the app to follow my system's light or dark preference and let me switch, so that the page is comfortable to read.

#### Acceptance Criteria

1. WHILE the system color scheme preference is dark, THE App_Theme SHALL apply the dark color scheme when the app opens.
2. WHILE the system color scheme preference is light, THE App_Theme SHALL apply the light color scheme when the app opens.
3. THE Top_Bar SHALL contain the Color_Scheme_Toggle with an accessible name that states the scheme it switches to.
4. WHEN the user activates the Color_Scheme_Toggle, THE App_Theme SHALL switch from the current color scheme to the other one without a page reload.
5. THE Color_Scheme_Toggle SHALL be keyboard operable.
6. THE Theme_Tokens SHALL give text on the primary, surface and error color roles a contrast ratio of at least 4.5:1 in both color schemes.
7. THE Frontend_Project SHALL NOT write the user's color scheme choice to `localStorage`, `sessionStorage` or a cookie. The choice therefore resets to the system preference on reload.

### Requirement 3: Hash routes and pages (TK-17)

**User Story:** As a visitor, I want the landing, login and profile pages at stable hash URLs, so that I can bookmark them and use the browser's back and forward buttons.

#### Acceptance Criteria

1. THE Router SHALL be a React Router hash router (`createHashRouter`) with the routes `/` for LandingPage, `/login` for LoginPage, `/profile` for ProfilePage and `*` for NotFoundPage, all rendered inside the App_Layout.
2. WHEN the user opens `/`, THE Frontend_Project SHALL show a heading named "Welcome" inside the App_Layout.
3. WHEN the user opens `/#/login`, THE Frontend_Project SHALL show a heading named "Login" inside the App_Layout.
4. WHEN the user opens `/#/profile`, THE Frontend_Project SHALL show a heading named "Profile" inside the App_Layout.
5. WHEN the user opens a hash path that no route matches, such as `/#/nope`, THE Frontend_Project SHALL show a heading named "Not found" inside the App_Layout.
6. WHEN the user presses the browser's back or forward button, THE Router SHALL show the Page that belongs to the restored URL.
7. WHEN the page reloads on a hash URL, THE Router SHALL show the Page that belongs to that URL.
8. THE Router SHALL load each Page lazily, and WHILE a Page is loading, THE Frontend_Project SHALL show the Loading_State inside the App_Layout.
9. THE Loading_State SHALL expose an accessible name that says content is loading.
10. THE Page placeholders SHALL contain a heading only, and SHALL NOT call the backend or the identity provider.

### Requirement 4: App layout and top bar (TK-17)

**User Story:** As a visitor, I want a consistent top bar on every page, so that I always know where I am and can reach the login page.

#### Acceptance Criteria

1. WHEN any Page renders, THE App_Layout SHALL render the Top_Bar above the Page content through an `<Outlet/>`.
2. THE Top_Bar SHALL show the application title.
3. THE Top_Bar SHALL contain a "Login" button that links to `/#/login`.
4. WHEN the user activates the "Login" button, THE Router SHALL show the LoginPage and the address bar SHALL show `/#/login`.
5. THE Top_Bar SHALL use the Material 3 top app bar style from the App_Theme.
6. THE Top_Bar SHALL give every interactive element an accessible name so that Playwright role locators can find it.
7. WHEN a Page is shown, THE App_Layout SHALL render the Page content inside a `main` landmark.

### Requirement 5: Error boundary (TK-17)

**User Story:** As a visitor, I want a friendly message when something breaks, so that I never see a blank page.

#### Acceptance Criteria

1. IF a Page throws while rendering, THEN THE Error_Boundary SHALL show a friendly error message in place of the Page content.
2. IF the Error_Boundary shows an error message, THEN THE Top_Bar SHALL remain visible.
3. THE Error_Boundary message SHALL use `role="alert"`.
4. THE Error_Boundary SHALL NOT show the error's stack trace or internal message to the user.
5. WHEN the Error_Boundary catches an error, THE Error_Boundary SHALL log the error to the browser console.
6. WHEN the user navigates to another route after an error was caught, THE Error_Boundary SHALL render the new Page normally.

### Requirement 6: Provider composition (TK-17)

**User Story:** As a developer, I want one place where the providers are nested, so that later features add their provider in a known position.

#### Acceptance Criteria

1. THE Providers SHALL nest `ConfigProvider`, then `ThemeProvider` with `CssBaseline`, then `QueryClientProvider`, then the Router, from the outermost to the innermost.
2. THE Frontend_Project SHALL contain the Auth_Placeholder in `src/auth/`, documented as the place where FT-8 adds `Auth0Provider` between the theme and the `QueryClientProvider`.
3. THE Providers SHALL NOT mount an Auth0 provider or call the identity provider.
4. WHEN `start()` in `src/app/bootstrap.tsx` loads a valid configuration, THE `App` component SHALL render the Providers with the loaded configuration.
5. IF the configuration fails to load, THEN THE Frontend_Project SHALL keep showing the Error_Screen from TK-15 without the theme, the router or the Query_Client.
6. THE Frontend_Project SHALL list `react-router` and `@tanstack/react-query` as dependencies with Exact_Versions that match the Pinned versions table, and SHALL NOT use `react-router-dom`.
7. IF the `@auth0/auth0-react` package is added in this spec, THEN THE Package_Manifest SHALL list it with the Exact_Version from the Pinned versions table.

### Requirement 7: API client requests (TK-18)

**User Story:** As a developer, I want one small wrapper for backend calls, so that every feature builds URLs, headers and JSON handling the same way.

#### Acceptance Criteria

1. WHEN the Api_Client requests a path, THE Api_Client SHALL send the request to `backendUrl` from the loaded configuration followed by the path. For example, with `backendUrl` `http://localhost:8000`, the path `/backend/v0/hello` SHALL produce a request to `http://localhost:8000/backend/v0/hello`.
2. WHEN `backendUrl` ends with a slash, THE Api_Client SHALL produce a URL with exactly one slash between `backendUrl` and the path.
3. WHEN the backend answers with a 2xx status and a JSON body, THE Api_Client SHALL return the parsed body.
4. WHEN a bearer token is passed, THE Api_Client SHALL send the header `Authorization: Bearer <token>`.
5. WHEN no bearer token is passed, THE Api_Client SHALL send no `Authorization` header.
6. THE Api_Client SHALL send the header `Accept: application/json`.
7. THE Api_Client SHALL accept an `AbortSignal` and SHALL pass it to `fetch`, so that TanStack Query can cancel requests.
8. THE Api_Client SHALL NOT store the bearer token anywhere after the request completes.

### Requirement 8: API client errors (TK-18)

**User Story:** As a developer, I want backend errors as one typed error, so that screens can react to the error code instead of parsing responses.

#### Acceptance Criteria

1. WHEN the backend answers with a non-2xx status and a Backend_Error_Body, THE Api_Client SHALL throw an Api_Error whose `status` is the HTTP status, whose `code` is `error-code` and whose `message` is `error-message`. For example, `401` with `{"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"}` SHALL give status 401 and code `ERR_TOKEN_REQUIRED`.
2. IF the backend answers with a non-2xx status and a body that is not a Backend_Error_Body, THEN THE Api_Client SHALL throw an Api_Error with the HTTP status and a generic code and message.
3. IF the backend answers with a 2xx status and a body that is not valid JSON, THEN THE Api_Client SHALL throw an Api_Error that states the response was not valid.
4. IF the request fails at network level, such as a refused connection or a CORS block, THEN THE Api_Client SHALL throw an Api_Error that states the backend is unreachable and has no HTTP status.
5. THE Api_Error SHALL be an `Error` subclass so that `instanceof Api_Error` identifies it.
6. IF the request is aborted through its `AbortSignal`, THEN THE Api_Client SHALL rethrow the abort error unchanged and SHALL NOT wrap it in an Api_Error.
7. THE Api_Client SHALL NOT sign the user out on a 401. Sign-out on 401 belongs to FT-12.

### Requirement 9: Query client (TK-18)

**User Story:** As a developer, I want a shared TanStack Query client with sensible defaults, so that pages get caching and retries without repeating the setup.

#### Acceptance Criteria

1. THE Frontend_Project SHALL create the Query_Client in `src/api/queryClient.ts` through a factory function, so that tests can create a fresh client per render.
2. WHEN a query fails with an Api_Error whose status is 400 to 499, THE Query_Client SHALL NOT retry the query.
3. WHEN a query fails with a network error or an Api_Error whose status is 500 or higher, THE Query_Client SHALL retry the query at most 2 times.
4. THE Query_Client SHALL set a default `staleTime` of 60 seconds for queries.
5. THE Providers SHALL create one Query_Client for the lifetime of the app and SHALL NOT create a new one on every render.
6. THE Query_Client SHALL set `refetchOnWindowFocus` to `false`, so that the demo page does not call the backend again on every tab switch.
7. THE Frontend_Project SHALL list `@tanstack/react-query` with the Exact_Version from the Pinned versions table.
8. THE Frontend_Project SHALL NOT add feature queries such as `hello` or `greeting` in this spec.

### Requirement 10: Test helper (TK-14 extension)

**User Story:** As a developer, I want `renderWithProviders()` to wrap everything a component needs, so that component tests look like the real app.

#### Acceptance Criteria

1. THE Test_Helper SHALL wrap the rendered element with `ConfigProvider`, then `ThemeProvider` and `CssBaseline`, then the Auth_Stub, then a `QueryClientProvider`, then a router.
2. THE Test_Helper SHALL create a fresh Query_Client for every call, with retries turned off, so that failing queries fail fast and tests do not share cache.
3. THE Test_Helper SHALL accept a `route` option with the default `'/'`, and SHALL start the router at that route.
4. THE Test_Helper SHALL keep the existing `config` option and its default.
5. THE Auth_Stub SHALL report a signed-out user by default, SHALL NOT call the identity provider, and SHALL NOT make a network request.
6. THE Test_Helper SHALL render the real route tree for the given `route` WHERE the test asks for the full app, and SHALL render only the given element otherwise.
7. WHEN a test makes a request with no matching MSW handler, THE test SHALL fail, as configured by `onUnhandledFrame: 'error'` for MSW 3.

### Requirement 11: Verification

**User Story:** As a maintainer, I want the new code covered by tests that run offline in CI, so that the pull request checks stay green.

#### Acceptance Criteria

1. THE Test_Runner SHALL cover each "Routes" example row of TK-17 (`/`, `/#/login`, `/#/profile`, `/#/nope`) with a component test that checks the heading and the App_Layout.
2. THE Test_Runner SHALL cover the Top_Bar scenario, the Error_Boundary scenario, and both color schemes with the Color_Scheme_Toggle.
3. THE Test_Runner SHALL cover the three TK-18 scenarios ("Uses the configured backend", "Error body is typed", "Bearer token") with MSW-backed tests, and SHALL cover each Api_Client error case in Requirement 8 and each retry rule in Requirement 9.
4. THE Test_Runner SHALL check the contrast ratio of the Theme_Tokens for text on the primary, surface and error roles in both color schemes.
5. WHEN all three tasks are complete, `pnpm install --frozen-lockfile`, `pnpm format:check`, `pnpm lint --max-warnings=0`, `pnpm typecheck`, `pnpm test:ci`, `pnpm build` and `pnpm check:pins` SHALL all exit 0, with the coverage thresholds from TK-14 still met.
6. THE Frontend_README, `frontend/design/design.md` and `frontend/design/tech.md` SHALL describe the theme, the routes, the providers and the API client, and SHALL remove the "added by TK-16/17/18" markers that are now true.
7. THE backlog status of TK-16, TK-17 and TK-18 SHALL be updated to `Done` when the work is verified.
8. THE work SHALL stay inside `frontend/`, apart from `docs/epics-and-stories/` status updates.

## Assumptions to confirm

These values are not fixed by the task files. The requirements above state them so they can be tested. Change them here before design if you disagree.

- The color scheme choice is not persisted (Requirement 2.7). The task files say only "follows the system preference, with a toggle".
- Query defaults are `staleTime` 60 seconds, at most 2 retries for network and 5xx failures, and no refetch on window focus (Requirements 9.3, 9.4, 9.6).
- The Api_Client does not sign out on 401 (Requirement 8.7). `frontend/design/design.md` says "a 401 signs the user out", which needs Auth0 and so belongs to FT-12.
- `Auth0Provider` and the `@auth0/auth0-react` package are not required here (Requirement 6.2, 6.7). The Pinned versions table lists TK-17 as the installer of the package, but the task description only asks for a placeholder.
- The MUI version in `tech.md` is 9.6.0, while the Stack table says "v7+". The Pinned versions table is used.
