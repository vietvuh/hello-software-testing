# TK-17 App shell, providers and hash routes

| Field | Value |
| --- | --- |
| Issue | [#38](https://github.com/vietvuh/hello-software-testing/issues/38) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Done |
| Requirements | REQ-APP-11 |
| Depends on | TK-15, TK-16 |
| Estimate | M |

## Description

- `src/app/providers.tsx`: `ConfigProvider` → `ThemeProvider` + `CssBaseline` →
  `QueryClientProvider` → router. An `src/auth/` placeholder where FT-8 adds
  `Auth0Provider`.
- `src/app/router.tsx`: React Router **hash** routes (DEC-03): `/` LandingPage, `/login`
  LoginPage, `/profile` ProfilePage, `*` NotFoundPage; pages lazy-loaded.
- `src/layouts/AppLayout/`: M3 top app bar with the app title and a **Login** button
  linking to `/#/login` (real behaviour in FT-4 and FT-8), plus `<Outlet/>`.
- `src/components/ErrorBoundary/` and `LoadingState`.
- Pages are placeholders with a heading only; this is the sample component set with tests.

## Acceptance criteria

```gherkin
Scenario Outline: Routes
  When I open http://localhost:5173/<url>
  Then I see the "<heading>" heading inside the app layout

  Examples:
    | url        | heading   |
    |            | Welcome   |
    | #/login    | Login     |
    | #/profile  | Profile   |
    | #/nope     | Not found |

Scenario: Top bar
  When any page renders
  Then the top bar shows the app title and a "Login" button that links to /#/login

Scenario: Render error
  Given a page throws while rendering
  Then the ErrorBoundary shows a friendly message instead of a blank page
```

URLs follow React Router's hash format, `/#/login` and `/#/profile` (DEC-19).

## Test cases

End-to-end cases ([test design](../../../test/FT-2/test-design.md)):

- [TC-SHELL-01](../../../test/FT-2/test-cases/TC-SHELL-01-TK-17-known-routes.md)
- [TC-SHELL-02](../../../test/FT-2/test-cases/TC-SHELL-02-TK-17-unknown-route.md)
- [TC-SHELL-03](../../../test/FT-2/test-cases/TC-SHELL-03-TK-17-top-bar-on-every-page.md)
- [TC-SHELL-04](../../../test/FT-2/test-cases/TC-SHELL-04-TK-17-login-navigates.md)
- [TC-SHELL-05](../../../test/FT-2/test-cases/TC-SHELL-05-TK-17-back-forward-reload.md)
