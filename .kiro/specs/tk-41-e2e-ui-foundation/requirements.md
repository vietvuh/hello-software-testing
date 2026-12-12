# Requirements Document

## Introduction

TK-41 builds the shared base that the FT-2 end-to-end specs (TK-42 to TK-45) use: a UI fixture file, a `configStub` fixture that controls `GET /config.json`, a valid config file, three Page Objects, a documented npm script for the `e2e-public` project, and the matching documentation updates. The task is test automation work. It changes only `playwright/` and `docs/`, and it adds no spec file.

Source: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-41-e2e-ui-foundation.md` (REQ-TST-04), the valid config in `docs/test/FT-2/test-design.md#test-environment`, `playwright/design/design.md` ("Adding a test case"), `playwright/README.md` and `AGENTS.md`.

## Glossary

- **UI_Fixture_Module**: `playwright/src/fixtures/ui.fixture.ts`, which exports `test` and `expect` extended with the Page Object fixtures and `configStub`.
- **Config_Stub**: the `configStub` fixture. It intercepts requests to the `/config.json` path of the frontend origin.
- **Config_Stub_Handle**: the object the `configStub` fixture gives to a test.
- **Valid_Config**: the JSON file `playwright/test-data/config/valid.json`, equal to the valid config in the FT-2 test design.
- **Top_Bar**: the Page Object `playwright/src/ui/components/top-bar.ts` for the element with role `banner`.
- **App_Shell_Page**: the Page Object `playwright/src/ui/pages/app-shell.page.ts` for headings inside the element with role `main`.
- **Config_Error_Page**: the Page Object `playwright/src/ui/pages/config-error.page.ts` for the configuration error screen.
- **E2E_Public_Project**: the Playwright project `e2e-public`, which runs `tests/e2e/public/`.
- **E2E_Public_Script**: the npm script that runs only E2E_Public_Project.
- **Check_Command**: `npm run check` in `playwright/` (format check, lint, type check).
- **Mapping_Docs**: `playwright/test-cases/e2e/README.md` and the FT-2 task files and tables under `docs/epics-and-stories/`.

## Requirements

### Requirement 1: Config stub fixture

**User Story:** As a test author, I want a `configStub` fixture, so that an E2E spec can control what `/config.json` returns without depending on the file the frontend serves.

#### Acceptance Criteria

1. WHEN a test calls the Config_Stub_Handle with a status and a body, THE Config_Stub SHALL answer every `GET /config.json` request of that test with that status and that body.
2. THE Config_Stub SHALL answer with a JSON content type WHEN the body is an object or a string given as JSON.
3. THE Config_Stub SHALL accept a raw string body, so that a test can send invalid JSON or an HTML page with status 200.
4. WHEN the test asks for an aborted connection, THE Config_Stub SHALL abort the `/config.json` request.
5. THE Config_Stub_Handle SHALL report the number of `GET /config.json` requests received since the stub was installed.
6. WHEN the test installs a stub in hold mode, THE Config_Stub SHALL keep each `/config.json` request unanswered until the test calls the release operation.
7. WHEN the test calls the release operation, THE Config_Stub SHALL answer every held request with the configured status and body.
8. WHEN the test changes the configured answer, THE Config_Stub SHALL use the new answer for later requests.
9. THE Config_Stub SHALL scope its interception to one test, so that parallel tests do not affect each other.
10. WHEN a test ends while requests are still held, THE Config_Stub SHALL release them so that the test can finish.

### Requirement 2: Valid config file

**User Story:** As a test author, I want a valid config file in `test-data`, so that every spec starts from the same known-good configuration.

#### Acceptance Criteria

1. THE Valid_Config SHALL contain exactly the valid config listed in the FT-2 test design, with placeholder values only.
2. THE UI_Fixture_Module SHALL expose the Valid_Config as a typed object that a spec can copy and change in code.
3. WHEN a test needs an invalid variant, THE test SHALL derive it in code from the Valid_Config, not from a second file.
4. THE Valid_Config SHALL hold no real client identifier, tenant, credential or token.

### Requirement 3: Page Objects

**User Story:** As a test author, I want Page Objects for the top bar, the headings and the configuration error screen, so that specs hold no locators.

#### Acceptance Criteria

1. THE Top_Bar SHALL locate its root by the role `banner`.
2. THE Top_Bar SHALL locate the Login control by accessible name "Login" with the role `link` or the role `button`, so that either rendering passes.
3. THE App_Shell_Page SHALL locate its headings inside the role `main`, by role `heading` and accessible name.
4. THE App_Shell_Page SHALL provide operations to open a route given as a hash path and to read whether a heading with a given name is visible.
5. THE Config_Error_Page SHALL locate the heading "Configuration error" and the role `alert` region.
6. THE UI_Fixture_Module SHALL provide the Top_Bar, the App_Shell_Page and the Config_Error_Page as fixtures built on the `page` fixture.
7. THE Top_Bar, THE App_Shell_Page and THE Config_Error_Page SHALL assert no text beyond the names given above, because the explanation text of the error screen is an open question in the test design.

### Requirement 4: Public run without backend

**User Story:** As a student, I want the public E2E run to need only the frontend, so that I can run it without a backend, credentials or a `.env` file.

#### Acceptance Criteria

1. WHEN E2E_Public_Project runs, THE project SHALL start no `setup` project and make no login attempt.
2. WHEN E2E_Public_Project runs and the frontend is the only running service, THE project SHALL need no backend and no Auth0 value.
3. WHEN no `.env` file exists, THE E2E_Public_Script SHALL run with the default `APP_BASE_URL`.
4. THE UI_Fixture_Module SHALL import no module that reads Auth0 environment variables or the token store.
5. THE E2E_Public_Script SHALL select E2E_Public_Project only.

### Requirement 5: Documentation

**User Story:** As a student reading the repository, I want the foundation described in the README and the design documents, so that I can find and reuse it.

#### Acceptance Criteria

1. THE `playwright/README.md` SHALL list the E2E_Public_Script, state that it needs only the frontend for the FT-2 specs, and name the new files in "What is where".
2. THE `playwright/design/design.md` SHALL describe `configStub`, `valid.json` and the three Page Objects in the layout tree, in the `ui.fixture.ts` section and in the opening status paragraph.
3. THE `playwright/design/tech.md` SHALL state which scripts and projects need no backend.
4. THE Mapping_Docs SHALL show TK-41 with status Done after the work is verified, in the task file and in the FT-2 task table.
5. THE `playwright/test-cases/e2e/README.md` SHALL keep one row per FT-2 case and gain no row for TK-41, because TK-41 adds no test case.

### Requirement 6: Verification

**User Story:** As a maintainer, I want the foundation verified by the existing quality gate, so that merging does not break the project.

#### Acceptance Criteria

1. WHEN the work is complete, THE Check_Command SHALL pass with no warnings.
2. WHEN a stub request returns 404, THE verification run SHALL show that the app receives the 404 and that the Config_Stub_Handle reports one request.
3. WHEN the verification run uses a temporary spec, THE temporary spec SHALL be deleted before the change is committed.
4. IF a locator in the Top_Bar, the App_Shell_Page or the Config_Error_Page matches nothing in the running frontend, THEN THE verification run SHALL show the mismatch and the locator SHALL be corrected to the rendered accessibility tree.
