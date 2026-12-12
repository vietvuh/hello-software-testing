# Design Document

## Overview

TK-37 adds `playwright/tests/api/public/not-found.spec.ts` with 14 tests for five cases: `TC-ERR-16` (5 paths), `TC-ERR-17` (1 path), `TC-ERR-18` (4 paths), `TC-ERR-22` (3 paths) and `TC-ERR-23` (1 request with a token header). Three small pieces of shared code go into `playwright/src/`: a generic `PathClient` that sends a `GET` to any path, a `pathClient` fixture, and one `expectNotFound` assertion that holds the expected not-found response. TK-38 reuses the assertion and extends the client.

Key decisions:

1. **One shared assertion owns the expected body.** `expectNotFound(response)` in `playwright/src/api/assertions/not-found.ts` checks status `404`, `Content-Type` containing `application/json` and the exact body `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`. The body literal exists there and nowhere else in `src/` or `tests/`, which is the second acceptance scenario of TK-37.
2. **A generic client, because the path is the test input.** `playwright/design/design.md` says an API path belongs in a client, not in a spec. Here the paths are the data under test (`/backend//v0/health`, `/BACKEND/v0/health`), so `PathClient.get(path, options?)` takes the path as an argument and owns no path of its own. The rows live in the spec as test data, next to the case that lists them. The layout rule in `design.md` gets a sentence for this exception.
3. **Paths are sent as written.** The client never normalises, and it does not follow redirects, so a trailing slash or `//` that the backend answers with a redirect shows up as a failing status instead of a silently followed hop (Requirement 1).
4. **One test per data row, generated in a loop.** Cases with several rows loop inside `test.describe` and keep the case ID in each title ("Adding a test case", step 5). Cases with one row (`TC-ERR-17`, `TC-ERR-23`) are a plain `test`.
5. **Expected values come from the case files.** For `TC-ERR-22` the case only requires status `404` and no `error-code` field. The test asserts exactly that and nothing about the body Echo's default handler returns, because the contract is silent on it (`product.md`: "Paths outside `/backend/*` are not covered by this rule").
6. **No login, no property-based tests.** The only credential is the literal header `Authorization: Bearer abc`, sent per request. The cases are fixed examples, so the design has no Correctness Properties section.

Research findings that shape the design:

- Playwright resolves a request path with `new URL(path, baseURL)` (`constructURLBasedOnBaseURL` in `playwright-core`). A path that starts with a single `/` replaces the base path and keeps everything after it unchanged. Checked with Node 22.19.0: `/backend//v0/health`, `/BACKEND/v0/health`, `/backend`, `/backend/`, `/backendx` and `/backend/v0/health/` all come out as typed. Only a path that *starts* with `//` would be read as a protocol-relative URL, and no case row does. `API_BASE_URL` has no path in the default setup, so nothing is lost by the replacement. Design check V7 confirms the bytes on the wire.
- `APIRequestContext` does not throw on `4xx` unless `failOnStatusCode` is set, so a `404` is a normal response. The `fetch` option `maxRedirects: 0` turns redirect following off.
- The backend design (`backend/design/design.md`, error handler rule 3) hands paths outside `/backend` to Echo's default handler. That explains why `TC-ERR-22` cannot assert the shared body. It is background only; the expected values come from the case files.

## Architecture

```mermaid
flowchart LR
  Spec["not-found.spec.ts<br/>TC-ERR-16, 17, 18, 22, 23"] --> Fixture["api.fixture.ts<br/>pathClient"]
  Spec --> Assertion["not-found.ts<br/>expectNotFound"]
  Fixture --> Client["PathClient.get(path, options?)"]
  Client --> Ctx["publicApi<br/>APIRequestContext, no Authorization"]
  Ctx -->|"GET path as written"| Backend["Backend :8000"]
  Assertion -.->|"reads"| Resp["APIResponse"]
```

New files: `path.client.ts`, `not-found.ts`, `not-found.spec.ts`. Changed: `api.fixture.ts` (one fixture added). Unchanged: `health.client.ts`, `env.ts`, `playwright.config.ts`, the `api-public` project and `health.spec.ts`.

## Components and Interfaces

### `PathClient` (`playwright/src/api/clients/path.client.ts`)

```ts
import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export interface PathRequestOptions {
  headers?: Record<string, string>;
}

// Sends GET to any path. The caller owns the path, so tests can send paths the API does not define.
export class PathClient extends BaseClient {
  get(path: string, options?: PathRequestOptions): Promise<APIResponse> {
    return this.api.get(path, { ...options, maxRedirects: 0 });
  }
}
```

- The path is passed to `APIRequestContext.get` untouched (Requirement 1.2).
- `maxRedirects: 0` makes a redirect the observed response (Requirement 1.3). Its reason is stated in a one-line comment in the final code.
- Only `GET` exists. TK-38 adds a method-taking call (for example `request(method, path, options)` on `fetch`) when it needs it.

### `api.fixture.ts` (change)

```ts
type TestFixtures = {
  publicApi: APIRequestContext; // no Authorization header
  healthClient: HealthClient; // built on publicApi
  pathClient: PathClient; // built on publicApi, any path
};

// inside base.extend<TestFixtures>({ ... })
pathClient: async ({ publicApi }, use) => {
  await use(new PathClient(publicApi));
},
```

`publicApi` and `healthClient` stay as they are. Like `healthClient`, `pathClient` is created only for tests that ask for it.

### `expectNotFound` (`playwright/src/api/assertions/not-found.ts`)

```ts
import { expect, type APIResponse } from '@playwright/test';

// The not-found response of REQ-APP-09. Defined once: every not-found test calls expectNotFound.
const NOT_FOUND_BODY = { 'error-code': 'ERR_NOT_FOUND', 'error-message': 'Page not Found' };

export async function expectNotFound(response: APIResponse): Promise<void> {
  expect(response.status()).toBe(404);
  expect(response.headers()['content-type']).toContain('application/json');
  expect((await response.json()) as unknown).toStrictEqual(NOT_FOUND_BODY);
}
```

- The `Content-Type` check runs before `response.json()`, so a non-JSON answer fails on the header with a readable message instead of a parse error.
- `toStrictEqual` fails on a missing, renamed or extra field, so "no other field" from the case files is covered.
- The function takes no path, method or header, so TK-38 can call it for `POST`, `PUT`, `PATCH`, `DELETE`, `PROPFIND` and `HEAD` (where it will reuse the constant or split a headers-only check; that is a TK-38 decision).
- `as unknown` keeps `@typescript-eslint/no-unsafe-assignment` satisfied without disabling it.

### `not-found.spec.ts` (target content)

```ts
import { expectNotFound } from '../../../src/api/assertions/not-found';
import { test, expect } from '../../../src/fixtures/api.fixture';

// TC-ERR-16: paths from docs/test/FT-1/test-cases/TC-ERR-16-TK-4-unknown-path.md
const unknownPaths = ['/backend/v0/nope', '/backend', '/backend/', '/backend/v0', '/backend/v0/'];

test.describe('TC-ERR-16 unknown path under /backend returns ERR_NOT_FOUND', () => {
  for (const path of unknownPaths) {
    test(`TC-ERR-16 unknown path under /backend returns ERR_NOT_FOUND: GET ${path} @api`, async ({
      pathClient,
    }) => {
      await expectNotFound(await pathClient.get(path));
    });
  }
});

// TC-ERR-17: docs/test/FT-1/test-cases/TC-ERR-17-TK-4-unknown-api-version.md
test('TC-ERR-17 unknown API version returns ERR_NOT_FOUND @api', async ({ pathClient }) => {
  await expectNotFound(await pathClient.get('/backend/v1/health'));
});

// TC-ERR-18: docs/test/FT-1/test-cases/TC-ERR-18-TK-4-near-miss-path.md
const nearMissPaths = [
  '/backend/v0/health/',
  '/backend/v0/healthz',
  '/backend/v0/HEALTH',
  '/backend//v0/health',
];

test.describe('TC-ERR-18 near misses of a known path return ERR_NOT_FOUND', () => {
  for (const path of nearMissPaths) {
    test(`TC-ERR-18 near misses of a known path return ERR_NOT_FOUND: GET ${path} @api`, async ({
      pathClient,
    }) => {
      await expectNotFound(await pathClient.get(path));
    });
  }
});

// TC-ERR-22: docs/test/FT-1/test-cases/TC-ERR-22-TK-4-outside-backend.md
const outsidePaths = ['/', '/backendx', '/BACKEND/v0/health'];

test.describe('TC-ERR-22 paths outside /backend do not use the shared body', () => {
  for (const path of outsidePaths) {
    test(`TC-ERR-22 paths outside /backend do not use the shared body: GET ${path} @api`, async ({
      pathClient,
    }) => {
      const response = await pathClient.get(path);

      expect(response.status()).toBe(404);
      expect(await response.text()).not.toContain('error-code');
    });
  }
});

// TC-ERR-23: docs/test/FT-1/test-cases/TC-ERR-23-TK-4-token-on-unknown-path.md
test('TC-ERR-23 a token does not change the not-found answer @api', async ({ pathClient }) => {
  const response = await pathClient.get('/backend/v0/nope', {
    headers: { Authorization: 'Bearer abc' },
  });

  await expectNotFound(response);
});
```

Notes:

- Titles start with the case ID and end with `@api`, so `-g TC-ERR-16` selects one case. A row title names its path, so every title is unique.
- `TC-ERR-22` reads the body as text and looks for the string `error-code`. That covers a JSON field and also a non-JSON body, and it does not depend on the format of Echo's default answer.
- `TC-ERR-23` needs no separate "not `401`" assertion: `expectNotFound` already requires `404`.
- `TC-ERR-18` includes `/backend/v0/health/` and `//`. If the backend ever answered `200` or a redirect, the status assertion fails; the case file's "never `200`" is therefore covered.
- Import order and layout may differ in the final code where Prettier or ESLint requires it.

### Traceability files

| File | Change |
| --- | --- |
| `playwright/test-cases/functional/README.md` | Rows `TC-ERR-16`, `17`, `18`, `22`, `23`: status `Automated`. Rows `TC-ERR-19`, `20`, `21`, `24` stay `Not yet` (TK-38) |
| `docs/test/FT-1/test-cases/TC-ERR-16-TK-4-unknown-path.md` and the four other case files | `Automated test` field names `playwright/tests/api/public/not-found.spec.ts` and the title prefix, in place of "Not yet (Playwright `@api`)" |
| `playwright/design/design.md` | Layout tree (`path.client.ts`, `assertions/not-found.ts`), layout rule for the generic client and shared assertion, fixture code, a not-found example in "Writing tests" that calls `expectNotFound` and does not repeat the body |
| `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-37-api-tests-not-found-paths.md` | `Verification` section, status `Done`, Definition of done |
| `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md` | TK-37 row: status `Done` |

`docs/test/FT-1/test-design.md` already maps the five cases (coverage rows for `TK-4`) and needs no change unless a contract mismatch is found (see Error Handling).

## Data Models

Constant arrays of path strings inside the spec, no external files:

```ts
const unknownPaths: string[]; // TC-ERR-16
const nearMissPaths: string[]; // TC-ERR-18
const outsidePaths: string[]; // TC-ERR-22
```

Counts: 5 + 1 + 4 + 3 + 1 = 14 tests. With the 7 health tests, `npm run test:api:public` runs 21.

## Error Handling

- **Path changed by the HTTP client.** The V7 check records the request line the backend receives. If any path differs from the case file (for example `//` collapsed), the change stops, records the limitation in the case file and the test, and asks the user instead of replacing the row (Requirement 10.6).
- **Case file and contract disagree.** Compared while designing: `TC-ERR-16`, `17`, `18`, `23` agree with `product.md` ("Not found") and `openapi.yaml` (`ERR_NOT_FOUND`, "Page not Found"); `TC-ERR-22` agrees with "Paths outside `/backend/*` are not covered by this rule" because it asserts only `404` and the absence of `error-code`. On a disagreement found later, the change stops, adds an open question to `docs/test/FT-1/test-design.md`, marks the case `Blocked` in the mapping and asks the user (Requirement 10.5). It does not adapt the test to the backend.
- **Backend answers differently from the spec.** The test fails and the discrepancy is reported as a possible backend defect. Candidates worth watching: `/backend` and `/backend/` (the backend treats both as under the rule), a redirect for a trailing slash, and `/backend//v0/health`, which a router may clean and serve as `/backend/v0/health` (`200`).
- **Backend not running.** Playwright reports `ECONNREFUSED` with the full URL for each test. Verified for TK-35 and TK-36; verified again here (Requirement 9.5).
- **`APIRequestContext` rejects a path.** `new URL` failures fall back to the given string, which would send a relative URL and fail with a clear message; none of the 14 paths does this.

## Testing Strategy

The deliverable is the tests, so the strategy proves they are correct and can fail. Checks run with the backend started from `backend/` (`go run ./cmd/backend`) as a background process, stopped at the end.

| Check | How | Covers |
| --- | --- | --- |
| V1 Static | `npm run typecheck`, `npm run check` | 1.6, 11.5 |
| V2 List | `npx playwright test --list --project=api-public -g "TC-ERR-(16\|17\|18\|22\|23)"` shows 14 tests, all under `api-public`; five distinct case IDs | 9.2 |
| V3 Pass | `npm run test:api:public`: 21 passed, no `setup`, no browser | 9.1, 9.4 |
| V4 No credentials | Run V3 with no `playwright/.env` (move it aside, restore it) and no `AUTH0_*` variable | 9.3 |
| V5 Backend down | Stop the backend, run again: non-zero exit, output names the target URL, for example `GET http://localhost:8000/backend/v0/nope` | 9.5 |
| V6 Can fail | With the backend running, mutate one thing at a time, see the right tests fail, then undo the edit and run again to see 21 pass: (a) change `Page not Found` in the helper, so `TC-ERR-16`, `17`, `18` and `23` fail; (b) change `404` to `200` in the helper, same tests fail; (c) change one `TC-ERR-18` row to `/backend/v0/health`, only that row fails, with status `200`; (d) change one `TC-ERR-22` row to `/backend/v0/nope`, only that row fails on `error-code` | 2.2 to 2.4, 5.4, 6.4, 6.5, 7.4 |
| V7 Sent as written | Point `API_BASE_URL` at a throwaway local listener that logs the raw request line and headers and answers `404`, run the 14 tests, and compare each logged line with the case files (`GET /backend//v0/health`, `GET /BACKEND/v0/health`, `GET /backend/`, header `Authorization: Bearer abc`). Remove the listener afterwards | 1.2, 1.3, 3.3, 5.3, 6.3, 7.3, 10.6 |
| V8 Content | `grep -rn "Page not Found" playwright --include=*.ts --exclude-dir=node_modules` returns one line, in `not-found.ts`; the same for `ERR_NOT_FOUND` in `.ts` files; `path.client.ts` contains no `/backend` path; the spec has no sleep, no locator, no token | 1.5, 2.5, 7.5, 8.3, 8.4 |
| V9 Scope | `git status` shows changes only under `playwright/` and `docs/`; no temporary file; `health.client.ts` and `health.spec.ts` unchanged | 11.6 |

Requirement coverage for the remaining items:

| Requirement | Verified by |
| --- | --- |
| 1.1, 1.4 | V1 and V3 |
| 2.1, 2.6, 2.7 | Review of `not-found.ts` against the case files |
| 3.1, 3.2, 3.5, 4.1 to 4.4, 5.1, 5.2, 5.5, 6.1, 6.2, 6.6, 7.1, 7.2, 8.1, 8.2, 8.5 | V2 and review of the spec against the case files and `design.md` |
| 10.1 to 10.4 | Review of the mapping and case files; `Not yet` no longer appears for the five rows and still appears for `TC-ERR-19`, `20`, `21`, `24` |
| 11.1 to 11.5 | Review of the changed documents and the V1 and V3 results |

Property-based testing is not used: each case lists its own fixed data rows and there is no input space to generate from.
