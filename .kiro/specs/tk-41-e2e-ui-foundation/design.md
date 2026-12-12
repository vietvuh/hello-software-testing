# Design Document

## Overview

TK-41 adds the shared layer the FT-2 E2E specs (TK-42 to TK-45) will build on: a
`configStub` fixture that controls `GET /config.json`, a committed valid config, three
Page Objects (`TopBar`, `AppShellPage`, `ConfigErrorPage`), the `ui.fixture.ts` module that
exposes them, an `npm` script for the `e2e-public` project, and the documentation updates
`playwright/design/design.md` already promises ("Still missing: ... the Page Objects").
Language: TypeScript (Playwright project), matching the rest of `playwright/`.

No test case is added by this task — it is pure test infrastructure consumed by TK-42
through TK-45, which design their own cases in `docs/test/FT-2/`.

## Dependency check

TK-41 depends on TK-33 (scaffold) and TK-17 (app shell with `banner`/`main` landmarks).

- **TK-33**: confirmed done. `playwright/playwright.config.ts`, `src/config/env.ts`,
  `src/api/fixtures (api.fixture.ts)`, folders `src/ui/pages/`, `src/ui/components/`,
  `test-data/` all exist (see `playwright/design/tech.md` status note and the repository
  tree). The `e2e-public` project is already defined in `playwright.config.ts`.
- **TK-17**: confirmed done (`docs/epics-and-stories/.../TK-17-app-shell-and-routes.md`
  status `Done`). `frontend/src/layouts/AppLayout/AppLayout.tsx` renders `<TopBar/>` and
  `<Box component="main">`, and `TopBar.tsx` renders `<AppBar>` (MUI `AppBar` is a `<header>`,
  giving the accessible role `banner`) with a `Button` labelled "Login" linking to
  `/#/login`. `frontend/src/pages/NotFoundPage.tsx`, `LandingPage.tsx` etc. render an
  `<h1>` inside that `main` region. These satisfy the landmark expectation TK-41 relies on.

No gap found for either dependency — see "Open questions" below for the one real
uncertainty this surfaced (the Login element's role).

## Architecture

```text
tests/e2e/public/*.spec.ts (TK-42..45, not built here)
        │ import
        ▼
src/fixtures/ui.fixture.ts  ───uses───▶ src/ui/pages/app-shell.page.ts
        │ provides                     src/ui/pages/config-error.page.ts
        │ (configStub, topBar,         src/ui/components/top-bar.ts
        │  appShellPage, configErrorPage)
        ▼
page.route('**/config.json', handler)  ───reads───▶ test-data/config/valid.json
```

`ui.fixture.ts` is the single import point for TK-42 to TK-45, following the pattern
already used by `api.fixture.ts`.

## Components and Interfaces

### `test-data/config/valid.json`

The valid config from the FT-2 test design, unchanged:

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

### `src/ui/components/top-bar.ts`

```ts
import type { Locator, Page } from '@playwright/test';

export class TopBar {
  readonly root: Locator;

  constructor(page: Page) {
    this.root = page.getByRole('banner');
  }

  // "Login" renders as a link today (RouterLink) but TK-17 allows a button; accept either.
  login(): Locator {
    return this.root.getByRole('link', { name: 'Login' }).or(
      this.root.getByRole('button', { name: 'Login' }),
    );
  }
}
```

### `src/ui/pages/app-shell.page.ts`

```ts
import type { Locator, Page } from '@playwright/test';

export class AppShellPage {
  readonly main: Locator;

  constructor(private readonly page: Page) {
    this.main = page.getByRole('main');
  }

  async goto(hashPath: string): Promise<void> {
    await this.page.goto(`/#${hashPath}`);
  }

  heading(name: string): Locator {
    return this.main.getByRole('heading', { name });
  }
}
```

### `src/ui/pages/config-error.page.ts`

```ts
import type { Locator, Page } from '@playwright/test';

export class ConfigErrorPage {
  readonly alert: Locator;
  readonly heading: Locator;

  constructor(page: Page) {
    this.alert = page.getByRole('alert');
    this.heading = this.alert.getByRole('heading', { name: 'Configuration error' });
  }
}
```

### `src/fixtures/ui.fixture.ts`: the `configStub` fixture

`configStub` wraps `page.route('**/config.json', ...)`. It is test-scoped (one `page` per
test, Playwright routes are per-`Page`), answers lazily (no network interception happens
until `page.goto` is called), and supports both an immediate-answer mode and a
hold-then-release mode for the "pending" test cases TK-42 will need (TC-CONFIG-02).

```ts
import { test as base, expect, type Page, type Route } from '@playwright/test';
import { AppShellPage } from '../ui/pages/app-shell.page';
import { ConfigErrorPage } from '../ui/pages/config-error.page';
import { TopBar } from '../ui/components/top-bar';
import validConfig from '../../test-data/config/valid.json';

export interface StubAnswer {
  status: number;
  body: unknown | string; // object -> JSON; string -> sent as-is (raw body, any content type)
}

export interface ConfigStub {
  /** Answer every future (and any currently held) request with this status/body. */
  set(answer: StubAnswer): Promise<void>;
  /** Hold every matching request unanswered until release() is called. */
  hold(): void;
  /** Release all currently held requests using the last answer passed to set(). */
  release(): Promise<void>;
  /** Make the route fail instead of returning a response (simulated connection error). */
  abort(): Promise<void>;
  /** Number of GET /config.json requests observed since the stub was installed. */
  readonly requestCount: number;
}

function sendAnswer(route: Route, answer: StubAnswer): Promise<void> {
  if (typeof answer.body === 'string') {
    return route.fulfill({ status: answer.status, body: answer.body });
  }
  return route.fulfill({ status: answer.status, contentType: 'application/json', json: answer.body });
}

async function installConfigStub(page: Page): Promise<ConfigStub> {
  let answer: StubAnswer = { status: 200, body: validConfig };
  let held = false;
  let aborted = false;
  const pendingRoutes: Route[] = [];
  let requestCount = 0;

  await page.route('**/config.json', async (route) => {
    requestCount += 1;
    if (aborted) {
      await route.abort();
      return;
    }
    if (held) {
      pendingRoutes.push(route);
      return;
    }
    await sendAnswer(route, answer);
  });

  return {
    async set(next) {
      answer = next;
      aborted = false;
      if (!held) return;
      // set() while held only changes the future answer; release() flushes held routes.
    },
    hold() {
      held = true;
    },
    async release() {
      held = false;
      const routes = pendingRoutes.splice(0, pendingRoutes.length);
      await Promise.all(routes.map((route) => sendAnswer(route, answer)));
    },
    async abort() {
      aborted = true;
      const routes = pendingRoutes.splice(0, pendingRoutes.length);
      await Promise.all(routes.map((route) => route.abort()));
    },
    get requestCount() {
      return requestCount;
    },
  };
}

type Fixtures = {
  configStub: ConfigStub;
  topBar: TopBar;
  appShellPage: AppShellPage;
  configErrorPage: ConfigErrorPage;
};

export const test = base.extend<Fixtures>({
  configStub: async ({ page }, use) => {
    const stub = await installConfigStub(page);
    await use(stub);
    await stub.release(); // never leave a test hanging on a held request
  },
  topBar: async ({ page }, use) => {
    await use(new TopBar(page));
  },
  appShellPage: async ({ page }, use) => {
    await use(new AppShellPage(page));
  },
  configErrorPage: async ({ page }, use) => {
    await use(new ConfigErrorPage(page));
  },
});

export { expect, validConfig };
```

`ui.fixture.ts` imports nothing from `src/auth/` or `src/config/env.ts`'s Auth0 getters, so
it pulls in no Auth0 environment requirement (Requirement 4.4). `tsconfig.json` needs
`"resolveJsonModule": true` (not currently set) to import the JSON file directly; the
alternative — reading and `JSON.parse`-ing the file at module load with `node:fs` — avoids
that config change and is likely simpler. The implementer picks whichever keeps `tsc
--noEmit` and `eslint` clean; this design treats it as an implementation detail covered by
Requirement 2.2, not a public contract.

### `package.json` script

```json
"test:e2e:public": "playwright test --project=e2e-public"
```

This script already exists in `package.json` (and is documented in `tech.md`'s Scripts
table) — it predates TK-41. TK-41's job is to make sure the README explicitly says this
script needs only the frontend for the FT-2 cases (today's README ties it to "backend,
frontend" generally, which is true for later specs like TC-STACK-04 but not for the FT-2
config/shell/theme specs that TK-42 to TK-45 will add under `e2e-public`).

## Data Models

| Type | Shape | Used by |
| --- | --- | --- |
| `StubAnswer` | `{ status: number; body: unknown \| string }` | `configStub.set`, `configStub.abort` implicitly (no body) |
| `ConfigStub` | `{ set, hold, release, abort, requestCount }` | TK-42, TK-43 specs |
| `valid.json` | the `AppConfig` shape from `frontend/src/config/schema.ts` | `configStub` default answer, specs building invalid variants |

## Error Handling

- `configStub.release()` is called automatically when the fixture tears down, even if a
  test forgets to release a held request, so a test cannot hang the worker (Requirement
  1.10).
- `sendAnswer` lets `body` be a raw string specifically so a spec can send truncated JSON or
  an HTML page with `status: 200` (the SPA-fallback case in the test design) without the
  fixture trying to `JSON.stringify` it again.
- Locators in `TopBar`, `AppShellPage` and `ConfigErrorPage` assert only role and accessible
  name; they do not assert the error screen's explanation text, which the test design lists
  as an open question (Requirement 3.7).

## Testing Strategy

This is test infrastructure with no requirements server; "correctness" means the fixture
behaves as documented and the Page Objects match the real, rendered frontend. Per the
PBT applicability rules, most of this task's acceptance criteria are configuration/wiring
checks (SMOKE) or page-object-to-DOM matching (INTEGRATION, verified by actually running
the suite against the frontend), not pure functions with a rich input space. Two behaviors
of the stub do vary meaningfully with input and are worth stating as properties (no
browser needed for the counting logic, though the project does not currently have a PBT
library — see Correctness Properties below for scope).

- **Unit-style / example tests** (temporary spec, written to prove the fixture works, then
  the behaviour is exercised for real by TK-42/TK-43's specs — see Task 7):
  - stub with `{status: 404}` → app sees 404, `requestCount` is 1 (the task's own
    acceptance criterion).
  - stub with a non-JSON string body and `status: 200` → request still resolves, body is
    the raw string.
  - `hold()` then `release()` → request only resolves after `release()`.
  - `abort()` → the page's fetch rejects/errors.
- **Page Object checks**: run a tiny spec against the real `pnpm dev` frontend (or document
  the exact manual command) to confirm `TopBar`, `AppShellPage` and `ConfigErrorPage`
  locators resolve against the actual rendered app shell, landing page and a forced
  config error. This is the INTEGRATION-classified verification from the prework, not a
  permanent spec file (TK-41 adds no `docs/test/` case, so no permanent spec belongs under
  `tests/e2e/public/` yet — see Open Questions).

## Correctness Properties

*A property is a characteristic or behavior that should hold true across all valid
executions of a system.*

Most of TK-41's acceptance criteria are one-shot wiring or UI-locator checks (SMOKE /
INTEGRATION in the prework), which this design intentionally verifies with examples, not
property tests. Two behaviors of `configStub` are pure enough and vary meaningfully enough
with input to state as properties; they are recorded here for traceability even though no
PBT library is set up in `playwright/` yet (`fast-check` is the natural choice if one is
added). Verification in Task 7 uses the equivalent as example-based repetition (several
status/body pairs, several request counts) rather than a generator-driven 100+ iteration
run, since that is consistent with the project's "keep dependencies few" constraint.

### Property 1: Stub answers echo the configured status and body

For any status code and any body (a JSON-serializable object, or a raw string) passed to
`configStub.set`, a `GET /config.json` request made afterwards SHALL receive exactly that
status and that body (as JSON when the body is an object, as-is when it is a string).

**Validates: Requirements 1.1, 1.2, 1.3, 1.8**

### Property 2: Request count equals the number of requests observed

For any sequence of N requests to `/config.json` made while a `configStub` is installed on
a page (held or not), `configStub.requestCount` SHALL equal N immediately after the Nth
request is received by the route handler.

**Validates: Requirements 1.5**

## Open Questions

1. **Login element role** (also listed in the FT-2 test design, "Is the top bar Login a
   link or a button?"). The running frontend renders a MUI `Button` wrapping a
   `RouterLink`, which exposes the accessible role `link`. TK-17's acceptance criteria say
   "a button that links", so `TopBar.login()` is written to accept either role
   (`.or(...)`) rather than guessing which one is authoritative. No code change to the
   frontend is in scope for TK-41 (frontend is out of scope per `AGENTS.md`); flag this to
   whoever owns TK-17/TK-44 if the ambiguity should be resolved in the frontend instead.
2. **No gap in TK-33 or TK-17** was found during this check — both are complete and expose
   what TK-41 needs (`e2e-public` project; `banner`/`main` landmarks). If either is found
   to be incomplete during implementation (for example, a missing landmark role once the
   actual rendered DOM is inspected with the browser), stop and raise it rather than
   reshape the Page Objects to compensate.
3. **JSON import mechanism** (`resolveJsonModule` vs `fs.readFileSync` + `JSON.parse` for
   `valid.json`) is left to the implementer, as noted under "Components and Interfaces";
   neither choice changes the fixture's public contract.
