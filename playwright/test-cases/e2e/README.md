# End-to-end (UI) test cases

Browser journeys through the frontend and the real backend, tag `@e2e`. Automated in
`playwright/tests/e2e/`. Columns and rules: [test-cases/README.md](../README.md).

## Cases

Add a section per feature as its test design appears in `docs/test/`.

### FT-2 Frontend application layout

[Test design](../../../docs/test/FT-2/test-design.md).

| Test case | Behaviour | Priority | Spec file | Task | Status |
| --------- | --------- | -------- | --------- | ---- | ------ |
| [TC-CONFIG-01](../../../docs/test/FT-2/test-cases/TC-CONFIG-01-TK-15-valid-config-at-start-up.md) | The app requests config.json once and starts | High | `tests/e2e/public/config.spec.ts` | [TK-42](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) | Not yet |
| [TC-CONFIG-02](../../../docs/test/FT-2/test-cases/TC-CONFIG-02-TK-15-no-page-before-config.md) | No page is rendered before config.json arrives | High | `tests/e2e/public/config.spec.ts` | [TK-42](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) | Not yet |
| [TC-CONFIG-03](../../../docs/test/FT-2/test-cases/TC-CONFIG-03-TK-15-config-read-again-on-reload.md) | A changed config.json is picked up on reload, without a rebuild | High | `tests/e2e/public/config.spec.ts` | [TK-42](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) | Not yet |
| [TC-CONFIG-04](../../../docs/test/FT-2/test-cases/TC-CONFIG-04-TK-15-served-default-config.md) | The config.json really served is valid and starts the app | High | `tests/e2e/public/config.spec.ts` | [TK-42](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) | Not yet |
| [TC-CONFIG-05](../../../docs/test/FT-2/test-cases/TC-CONFIG-05-TK-15-config-cannot-be-loaded.md) | config.json cannot be loaded | High | `tests/e2e/public/config-errors.spec.ts` | [TK-43](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-43-e2e-config-errors.md) | Not yet |
| [TC-CONFIG-06](../../../docs/test/FT-2/test-cases/TC-CONFIG-06-TK-15-config-not-json.md) | config.json is not valid JSON | High | `tests/e2e/public/config-errors.spec.ts` | [TK-43](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-43-e2e-config-errors.md) | Not yet |
| [TC-CONFIG-07](../../../docs/test/FT-2/test-cases/TC-CONFIG-07-TK-15-config-invalid-fields.md) | config.json has a missing or invalid setting | High | `tests/e2e/public/config-errors.spec.ts` | [TK-43](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-43-e2e-config-errors.md) | Not yet |
| [TC-CONFIG-08](../../../docs/test/FT-2/test-cases/TC-CONFIG-08-TK-15-error-screen-on-deep-link.md) | Bad config shows the error screen on every route | Medium | `tests/e2e/public/config-errors.spec.ts` | [TK-43](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-43-e2e-config-errors.md) | Not yet |
| [TC-CONFIG-09](../../../docs/test/FT-2/test-cases/TC-CONFIG-09-TK-15-no-secrets-in-config.md) | The served config.json holds no secrets | Medium | `tests/e2e/public/config.spec.ts` | [TK-42](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) | Not yet |
| [TC-CONFIG-10](../../../docs/test/FT-2/test-cases/TC-CONFIG-10-TK-15-new-backend-url-is-used.md) | A new backendUrl is used after a reload | Medium | `tests/e2e/public/config.spec.ts` | [TK-42](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-42-e2e-config-loading.md) | Blocked |
| [TC-SHELL-01](../../../docs/test/FT-2/test-cases/TC-SHELL-01-TK-17-known-routes.md) | Each known route shows its page inside the app layout | High | `tests/e2e/public/app-shell.spec.ts` | [TK-44](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md) | Not yet |
| [TC-SHELL-02](../../../docs/test/FT-2/test-cases/TC-SHELL-02-TK-17-unknown-route.md) | An unknown route shows the Not found page | Medium | `tests/e2e/public/app-shell.spec.ts` | [TK-44](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md) | Not yet |
| [TC-SHELL-03](../../../docs/test/FT-2/test-cases/TC-SHELL-03-TK-17-top-bar-on-every-page.md) | The top bar with Login is on every page | High | `tests/e2e/public/app-shell.spec.ts` | [TK-44](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md) | Not yet |
| [TC-SHELL-04](../../../docs/test/FT-2/test-cases/TC-SHELL-04-TK-17-login-navigates.md) | Login in the top bar opens the login page without reloading the app | High | `tests/e2e/public/app-shell.spec.ts` | [TK-44](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md) | Not yet |
| [TC-SHELL-05](../../../docs/test/FT-2/test-cases/TC-SHELL-05-TK-17-back-forward-reload.md) | Back, forward and reload keep the right page | Medium | `tests/e2e/public/app-shell.spec.ts` | [TK-44](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-44-e2e-app-shell-routes.md) | Not yet |
| [TC-THEME-01](../../../docs/test/FT-2/test-cases/TC-THEME-01-TK-16-follows-system-preference.md) | The color scheme follows the system preference | Low | `tests/e2e/public/theme.spec.ts` | [TK-45](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-45-e2e-theme.md) | Not yet |
| [TC-THEME-02](../../../docs/test/FT-2/test-cases/TC-THEME-02-TK-16-toggle-switches-scheme.md) | The toggle switches between light and dark | Low | `tests/e2e/public/theme.spec.ts` | [TK-45](../../../docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-45-e2e-theme.md) | Blocked |

## Features that will need end-to-end cases

| Feature                                                                                                         | Behaviour                                    | Suite           |
| --------------------------------------------------------------------------------------------------------------- | -------------------------------------------- | --------------- |
| [FT-4](../../../docs/epics-and-stories/EP-2-landing-page/FT-4-landing-page-top-bar-and-welcome.md)              | Visitor sees the top bar and welcome message | public          |
| [FT-8](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md) | Login and logout through Auth0               | public, secured |
| [FT-10](../../../docs/epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md)                        | Visitor cannot open the profile page         | public          |
| [FT-11](../../../docs/epics-and-stories/EP-5-profile-page/FT-11-profile-user-information.md)                    | Profile page shows the user's information    | secured         |
| [FT-12](../../../docs/epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md)                      | Signed-in landing page shows the greeting    | secured         |
| [FT-13](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md)            | Silent login after a reload                  | secured         |
