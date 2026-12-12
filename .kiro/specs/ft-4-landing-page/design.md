# Design Document

## Overview

A `welcome` feature folder holds the query and the component. The landing page renders only
that component. The API client, retry rules, loading component and top bar are reused.

```text
LandingPage ── WelcomeMessage ── useWelcomeMessage ── useApiClient ── GET /backend/v0/hello
                   ├─ pending ─▶ LoadingState
                   ├─ error ───▶ Alert (fixed sentence)
                   └─ success ─▶ <h1>{message}</h1>
```

## Frontend (TK-54)

| File | Change |
| --- | --- |
| `src/features/welcome/useWelcomeMessage.ts` | `useQuery(['hello'])`; rejects a body without a usable `message` |
| `src/features/welcome/WelcomeMessage.tsx` | The three states |
| `src/features/welcome/WelcomeMessage.test.tsx` | Message, loading, each failure kind |
| `src/features/welcome/index.ts` | Export, like the component folders |
| `src/pages/LandingPage.tsx` | Renders `<WelcomeMessage />` |

```ts
queryFn: async ({ signal }) => {
  const body = await api.get<unknown>('/backend/v0/hello', { signal });
  // Not a usable message: the same ApiError as a body that is not JSON.
  if (!hasMessage(body)) throw new ApiError({ status: 200, code: API_ERROR_CODES.invalid, message: '…' });
  return body.message;
}
```

- **Default retry rules stay** (TK-54). A network or `5xx` failure, and an unusable `200`
  body, are tried 3 times, so the alert appears after about 3 seconds. A `4xx` answer shows it
  at once.
- The alert uses a fixed sentence and never the `ApiError` message.
- The query is cached for 60 s, so going back to `/` does not call `/hello` again.

Unit tests that expect "Welcome" now expect the message of the default MSW handler:
`LandingPage`, `App`, `providers`, `bootstrap` and `AppLayout`.

## End-to-end tests (TK-55)

| File | Change |
| --- | --- |
| `src/fixtures/ui.fixture.ts` | The stub behind `configStub` becomes a general route stub; add `helloStub`, `landingPage` |
| `src/ui/pages/landing.page.ts` | `message()`, `loading`, `errorAlert`, `goto()` |
| `tests/e2e/public/landing.spec.ts` | TC-LAND-01 to 07 |
| `tests/e2e/public/config.spec.ts` | Stub `/hello`; add TC-CONFIG-10 |
| `tests/e2e/public/{app-shell,theme}.spec.ts` | Stub `/hello`; expect the message |
| `src/ui/assertions/config-error.ts`, `config-errors.spec.ts` | The absence check matches headings starting with "Welcome" |

- `helloStub` offers the same calls as `configStub` (`set`, `hold`, `release`, `abort`) and
  keeps the recorded requests (URL and headers).
- It matches `**/backend/v0/hello` on any host and sends
  `Access-Control-Allow-Origin: <APP_BASE_URL>`, because the backend is another origin.
- The call is a simple `GET`, so there is no preflight to stub.
- Its default answer is `200 {"message": "Welcome to Hello Testing"}`, set in one constant.
- Cases where the call is retried wait up to 10 s for the alert.
- TC-CONFIG-10 changes the config stub and the hello answer between the two loads and checks
  the recorded request URLs, so one stub covers both hosts.

## Documents

`frontend/design/design.md` (route table, page and data flow), `playwright/design/`,
`playwright/README.md`, the E2E mapping, the TC-LAND files and the FT-2 case files and test
design listed under
[Effect on earlier cases](../../../docs/test/FT-4/test-design.md#effect-on-earlier-cases).
TC-LAND-04 gets the same "allow up to 10 s" note as TC-LAND-03.

## Verification

- `frontend/`: `pnpm lint`, `pnpm format:check`, `pnpm typecheck`, `pnpm test:ci`,
  `pnpm build`. This machine has Node 22; the project asks for 26.
- E2E against the production build (`pnpm preview`, port 5173, free at the time of writing),
  with no backend running: the public tests must not need one.
- `npm run check`, the whole `e2e-public` project and a `--repeat-each=5` run.
- In a throwaway copy of `frontend/`, render nothing on failure: TC-LAND-03 must fail.
- One manual-style check against the real backend (`go run`), outside the test suite.

## Delivery

TK-54 alone turns the FT-2 E2E tests red, so TK-54 and TK-55 are merged in one pull request.
