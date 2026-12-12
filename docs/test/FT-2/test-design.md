# Test design: FT-2 Frontend application layout

| Field | Value |
| --- | --- |
| Feature | [FT-2](../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md) |
| Tasks under test | [TK-15](../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-15-runtime-config.md) runtime config, [TK-16](../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-16-material3-theme.md) theme, [TK-17](../../epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-17-app-shell-and-routes.md) app shell and routes |
| Requirements | REQ-APP-11, REQ-APP-12, REQ-NFR-02, REQ-NFR-04 |
| Level | End-to-end (through the browser), tag `@e2e` |
| Test cases | [test-cases/](test-cases/) |

## Table of contents

- [Scope](#scope)
- [Test basis](#test-basis)
- [Test environment](#test-environment)
- [Runtime config (TK-15)](#runtime-config-tk-15)
  - [State transitions](#state-transitions)
  - [Equivalence partitioning](#equivalence-partitioning)
- [App shell and routes (TK-17)](#app-shell-and-routes-tk-17)
  - [Route partitions](#route-partitions)
  - [Navigation transitions](#navigation-transitions)
- [Theme (TK-16)](#theme-tk-16)
- [Coverage](#coverage)
- [Open questions](#open-questions)

## Scope

In:

- Loading `/config.json` at start-up: when it is requested, what happens while it is pending,
  what happens when it is missing or invalid, and that a changed file is picked up on reload
  (TK-15).
- The app shell: top bar, hash routes and the placeholder pages (TK-17).
- Light and dark color scheme (TK-16).

Out of scope:

- Lint, formatting, type check, coverage, CI workflows and the Docker image (TK-13, TK-19 to
  TK-23). The "config can change without a rebuild" behaviour is tested in the browser by
  changing what `/config.json` returns, not by mounting a file into a container.
- The API client (TK-18): no page calls the backend in FT-2, so nothing is visible in the
  browser. Unit tests cover it.
- The ErrorBoundary (TK-17 "Render error"): a user cannot make a page throw. Component tests
  cover it.
- Theme contrast (TK-16 "Contrast") and the exact M3 tokens: visual and accessibility checks,
  not functional E2E.
- Landing page content (FT-4), login (FT-8, FT-13), profile (FT-10, FT-11).

## Test basis

- [FT-2](../../epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md)
  feature Acceptance Criteria, and the TK-15, TK-16 and TK-17 Acceptance Criteria.
- [product.md](../../../.kiro/steering/product.md): pages and `config.json`.
- [frontend/design/design.md](../../../frontend/design/design.md): start-up sequence.
- DEC-03, DEC-16, DEC-17, DEC-19.

## Test environment

- The frontend runs on `http://localhost:5173` (`APP_BASE_URL`), from `pnpm dev` or
  `pnpm build && pnpm preview`.
- No backend, no Auth0 tenant and no credentials are needed. All cases are `public`.
- Cases that need a particular config stub `GET /config.json` with `page.route`, so they do
  not depend on the local file. TC-CONFIG-04 and TC-CONFIG-09 use the file really served:
  `frontend/public/config.json` is git-ignored, so create it first by copying the committed
  template `config.json.tmp`.

**Valid config** (used by every case unless it says otherwise; placeholder values only):

```json
{
  "backendUrl": "http://localhost:8000",
  "idp": {
    "auth0": {
      "domain": "test-tenant.example.auth0.com",
      "clientId": "test-client-id",
      "audience": "https://hello-software-testing-api",
      "redirectUri": "http://localhost:5173/",
      "scope": "openid profile email offline_access"
    }
  }
}
```

## Runtime config (TK-15)

### State transitions

```text
            page load / reload
                   |
                   v
        +----- LOADING (no page content) -----+
        | valid config                        | cannot load, not JSON,
        v                                     v failed validation
    APP READY                          CONFIGURATION ERROR
        |                                     |
        +----------- reload ------------------+
                   (config is read again)
```

| Transition | Case |
| --- | --- |
| Load → loading → ready | TC-CONFIG-01, TC-CONFIG-02 |
| Load → configuration error | TC-CONFIG-05, 06, 07, 08 |
| Ready → reload → error | TC-CONFIG-03 |
| Error → reload → ready | TC-CONFIG-03 |

### Equivalence partitioning

| Input | Partition | Values used | Expected |
| --- | --- | --- | --- |
| Response | `200` with valid JSON and all fields | the valid config | app |
| Response | Error status | `404`, `500` | error screen |
| Response | No response | connection aborted | error screen |
| Body | Not JSON | empty body, truncated JSON, an HTML page | error screen |
| `backendUrl` | Missing | key removed | error screen |
| `backendUrl` | Not a URL | `""`, `"not-a-url"` | error screen |
| `idp.auth0.clientId` | Missing | key removed | error screen |

The HTML page row matters: a server with an SPA fallback answers `200` with `index.html` when
`config.json` does not exist.

## App shell and routes (TK-17)

### Route partitions

| Partition | URL | Heading |
| --- | --- | --- |
| Root | `/` | The message of `/hello` (FT-4), stubbed |
| Known hash route | `/#/login` | Login |
| Known hash route | `/#/profile` | Profile |
| Unknown hash route | `/#/nope` | Not found |
| Near miss | `/#/login/extra` | Not found |

FT-4 replaced the "Welcome" placeholder with the message of `GET /backend/v0/hello`, so these
cases stub that call. FT-10 will redirect visitors away from `/#/profile` and updates
TC-SHELL-01 in the same pull request.

### Navigation transitions

| From | Action | To | Case |
| --- | --- | --- | --- |
| `/` | click **Login** | `/#/login` | TC-SHELL-04 |
| `/#/login` | browser back | `/` | TC-SHELL-05 |
| `/` | browser forward | `/#/login` | TC-SHELL-05 |
| `/#/login` | reload | `/#/login` | TC-SHELL-05 |

## Theme (TK-16)

| System preference | Toggle used | Expected scheme | Case |
| --- | --- | --- | --- |
| Light | No | light | TC-THEME-01 |
| Dark | No | dark | TC-THEME-01 |
| Light | Once / twice | dark / light | TC-THEME-02 |

The scheme is judged by the computed background color of the page: relative luminance above
0.5 is light, below 0.5 is dark. No exact color is asserted.

## Coverage

| Source | Acceptance criterion | Test cases |
| --- | --- | --- |
| FT-2, TK-15 | "Config is loaded at start-up" / "Valid config" | TC-CONFIG-01, 02, 04 |
| FT-2 | "Config can change without a rebuild"; TK-15 "Replaced at runtime" | TC-CONFIG-03 (re-read), TC-CONFIG-10 (new URL used) |
| FT-2, TK-15 | "Config is missing or invalid" / "Bad config" | TC-CONFIG-05, 06, 07, 08 |
| REQ-NFR-02 | Only public values in `config.json` | TC-CONFIG-09 |
| TK-17 | "Routes" | TC-SHELL-01, 02 |
| TK-17 | "Top bar" | TC-SHELL-03, 04 |
| TK-17 | Hash routing works with browser history and reload (DEC-03) | TC-SHELL-05 |
| TK-17 | "Render error" | Component tests, not E2E |
| TK-16 | "Dark mode" | TC-THEME-01, 02 |
| TK-16 | "Theme applied", "Contrast" | Not E2E (see Scope) |

## Open questions

| Question | Effect on the cases |
| --- | --- |
| How can E2E prove the app **uses** the Auth0 settings? No page calls Auth0 yet. `backendUrl` is covered by TC-CONFIG-10 since FT-4. | The Auth0 settings are checked by FT-8. |
| What is the toggle's accessible name (TK-16)? | TC-THEME-02 is `Blocked`. |
| Defect found in TK-45: the toggle changes its label but no color, so TK-16 "the toggle switches between light and dark" is not met. When is it fixed? | TC-THEME-02 would fail until then. |
| What does the error screen say besides "Configuration error"? | Cases assert that text only, not the explanation. |
| Which config fields besides `backendUrl` and `idp.auth0.clientId` are required? Is an empty `clientId` invalid? | Only the TK-15 examples and an empty `backendUrl` are tested. |
| What is the app title in the top bar? | TC-SHELL-03 does not assert its wording. |
| Is the top bar **Login** a link or a button in the accessibility tree? TK-17 says "button that links". | The Page Object accepts either role. |
