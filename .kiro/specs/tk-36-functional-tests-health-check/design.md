# Design Document

## Overview

TK-36 adds six tests to `playwright/tests/api/public/health.spec.ts`: four for `TC-HEALTH-05` (one per `Authorization` value) and two for `TC-HEALTH-06` (one per extra input). The existing `TC-HEALTH-04` test stays as it is. The only production-side change in `playwright/src/` is one optional parameter on `HealthClient.get`, so a spec can pass a header or a query string without writing the path.

Key decisions:

1. **One test per data row, generated in a loop.** `playwright/design/design.md` ("Adding a test case", step 5) allows a case with several data rows to loop inside `test.describe`, keeping the ID in each title. A failing row then names itself in the report.
2. **Per-request headers, not a new fixture.** `publicApi` stays free of an `Authorization` header (TK-35, Requirement 2.3). Credential rows are sent as request options. No `authApi` or token code is touched.
3. **Expected values come from the case files.** The rows and assertions are copied from `TC-HEALTH-05` and `TC-HEALTH-06`, which agree with `product.md` ("`200 OK` while the service is up") and `openapi.yaml`.
4. **No property-based tests.** The cases are black-box HTTP examples over a fixed list of rows, so example-based Playwright tests fit. The design has no Correctness Properties section.

## Architecture

```mermaid
flowchart LR
  Spec["health.spec.ts<br/>TC-HEALTH-04, 05, 06"] --> Fixture["api.fixture.ts<br/>healthClient"]
  Fixture --> Client["HealthClient.get(options?)"]
  Client --> Ctx["publicApi<br/>APIRequestContext, no Authorization"]
  Ctx -->|"GET /backend/v0/health"| Backend["Backend :8000"]
```

Only the spec and `HealthClient` change. The fixture file, `env.ts`, `playwright.config.ts` and the `api-public` project are unchanged.

## Components and Interfaces

### `HealthClient` (`playwright/src/api/clients/health.client.ts`)

```ts
import type { APIResponse } from '@playwright/test';
import { BaseClient } from './base.client';

export interface HealthRequestOptions {
  headers?: Record<string, string>;
  params?: Record<string, string>;
}

export class HealthClient extends BaseClient {
  get(options?: HealthRequestOptions): Promise<APIResponse> {
    return this.api.get('/backend/v0/health', options);
  }
}
```

- Called without arguments it behaves as before (Requirement 1.2). `options` is passed straight to `APIRequestContext.get`, which accepts `headers` and `params`.
- The path stays in this file only (Requirement 1.3).

### `health.spec.ts` (target content)

```ts
import { test, expect } from '../../../src/fixtures/api.fixture';

interface HealthBody {
  status: string;
}

test('TC-HEALTH-04 health check returns 200 UP @api', async ({ healthClient }) => {
  // unchanged from TK-35
});

// TC-HEALTH-05: values from docs/test/FT-1/test-cases/TC-HEALTH-05-TK-5-health-no-credentials.md
const credentialRows = [
  { label: 'no Authorization header', headers: {} },
  { label: 'Authorization Bearer abc', headers: { Authorization: 'Bearer abc' } },
  { label: 'Authorization empty Bearer', headers: { Authorization: 'Bearer ' } },
  { label: 'Authorization Basic', headers: { Authorization: 'Basic dXNlcjpwYXNz' } },
];

test.describe('TC-HEALTH-05 health check needs no credentials', () => {
  for (const { label, headers } of credentialRows) {
    test(`TC-HEALTH-05 health check needs no credentials: ${label} @api`, async ({
      healthClient,
    }) => {
      const response = await healthClient.get({ headers });

      expect(response.status()).toBe(200);
      expect((await response.json()) as HealthBody).toStrictEqual({ status: 'UP' });
    });
  }
});

// TC-HEALTH-06: values from docs/test/FT-1/test-cases/TC-HEALTH-06-TK-5-health-extra-input.md
const inputRows = [
  { label: 'query verbose=1', options: { params: { verbose: '1' } } },
  { label: 'Accept application/xml', options: { headers: { Accept: 'application/xml' } } },
];

test.describe('TC-HEALTH-06 health check ignores extra client input', () => {
  for (const { label, options } of inputRows) {
    test(`TC-HEALTH-06 health check ignores extra client input: ${label} @api`, async ({
      healthClient,
    }) => {
      const response = await healthClient.get(options);

      expect(response.status()).toBe(200);
      expect(response.headers()['content-type']).toContain('application/json');
      expect((await response.json()) as HealthBody).toStrictEqual({ status: 'UP' });
    });
  }
});
```

Notes:

- Titles start with the case ID and end with `@api`, so `-g TC-HEALTH-05` selects all four rows (Requirements 2.2, 3.2).
- `HealthBody` keeps the type-aware lint rules (`no-unsafe-assignment`) satisfied without disabling them. The final code may differ in layout where Prettier or ESLint requires it.
- `TC-HEALTH-05` does not assert `Content-Type`, because its case file does not list it. `TC-HEALTH-04` and `TC-HEALTH-06` do.
- The `none` row passes `headers: {}`, which sends no `Authorization` header.

### Traceability files

| File | Change |
| --- | --- |
| `playwright/test-cases/functional/README.md` | `TC-HEALTH-05` and `TC-HEALTH-06` rows: status `Automated` |
| `docs/test/FT-1/test-cases/TC-HEALTH-05-TK-5-health-no-credentials.md` | `Automated test` field names the spec and the title prefix `TC-HEALTH-05 health check needs no credentials: <row> @api` |
| `docs/test/FT-1/test-cases/TC-HEALTH-06-TK-5-health-extra-input.md` | same, with prefix `TC-HEALTH-06 health check ignores extra client input: <row> @api` |
| `playwright/design/design.md` | `HealthClient.get` signature, health spec example with a loop |
| TK-36 task page and FT-1 task table | Verification section, status `Done` |

## Data Models

Two constant arrays inside the spec, no external files.

```ts
type CredentialRow = { label: string; headers: Record<string, string> };
type InputRow = { label: string; options: HealthRequestOptions };
```

Rows are test data, so they are declared next to the tests that use them.

## Error Handling

- **Empty `Bearer ` value.** Node's HTTP client may trim or alter a trailing space. The verification run checks what is sent (for example through a local echo server or the Backend response). If the value cannot be sent as written, the change records the limitation in `TC-HEALTH-05` and asks the user (Requirement 6.6).
- **Case file and contract disagree.** The change stops, adds an open question to `docs/test/FT-1/test-design.md`, marks the case `Blocked` and asks (Requirement 6.5). The contract and case files were compared while designing and agree.
- **Backend not running.** Playwright reports `ECONNREFUSED` with the full URL for each test. This was verified for TK-35 and is verified again here (Requirement 5.5).
- **Unexpected behaviour of the Backend** (for example `Accept: application/xml` returns `406`). The test fails. The expected values are not adapted to the Backend; the discrepancy goes to the user as a possible backend defect.

## Testing Strategy

The deliverable is the tests themselves, so the strategy is to prove they are correct and can fail.

| Check | How | Covers |
| --- | --- | --- |
| V1 Static | `npm run typecheck`, `npm run check` | 1.4, 7.5 |
| V2 List | `npx playwright test --list --project=api-public -g TC-HEALTH` shows seven tests, all under `api-public` | 5.2 |
| V3 Pass | Start the Backend, `npm run test:api:public`: seven passed, no `setup`, no browser | 5.1, 5.3, 5.4 |
| V4 No credentials | Run V3 with no `playwright/.env` and no `AUTH0_*` variable | 5.3 |
| V5 Backend down | Stop the Backend, run again: non-zero exit, output names `http://localhost:8000/backend/v0/health` | 5.5 |
| V6 Can fail | Temporarily change one expectation per case (status `201`; body with an extra field; wrong header), see each fail, restore the spec | 2.4, 2.5, 3.4 to 3.6 |
| V7 Sent as written | Confirm the four `Authorization` values and the two inputs reach the Backend as in the case files (check with a throwaway local listener, removed afterwards) | 2.3, 2.7, 3.3, 6.6 |
| V8 Content | `grep -rn "/backend/v0/health" playwright/src playwright/tests` returns only `health.client.ts`; spec has no sleep, no locator | 1.3, 4.3, 4.4 |
| V9 Scope | `git status` shows changes only under `playwright/` and `docs/`; no temporary file | 7.4 |

Requirement coverage for the remaining items:

| Requirement | Verified by |
| --- | --- |
| 1.1, 1.2 | V1 and the unchanged `TC-HEALTH-04` passing in V3 |
| 2.1, 2.2, 3.1, 3.2 | V2 |
| 2.6, 3.7, 4.1, 4.2, 4.5 | Review of the spec against the case files and `design.md` |
| 6.1 to 6.4 | Review of the mapping and case files; `Not yet` no longer appears for the two rows |
| 7.1 to 7.3 | Review of the changed documents |

Property-based testing is not used: there is no input space to generate from; each case lists its rows.
