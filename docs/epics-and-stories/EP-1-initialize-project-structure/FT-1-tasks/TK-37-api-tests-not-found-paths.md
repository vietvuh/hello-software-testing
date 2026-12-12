# TK-37 Functional tests for not-found paths

| Field | Value |
| --- | --- |
| Issue | [#60](https://github.com/vietvuh/hello-software-testing/issues/60) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Done |
| Requirements | REQ-APP-09, REQ-TST-03 ([docs/requirements](../../../requirements/README.md)) |
| Depends on | TK-35, TK-4 |
| Estimate | M |

## Description

Automate the cases about which **path** is found. Add one shared assertion for the not-found
response (status, content type, exact body) in `src/`, so no spec repeats it. TK-38 uses it too.

Test automation task: work only in `playwright/` (plus the `docs/` updates below), following
[Adding a test case](../../../../playwright/design/design.md#adding-a-test-case). Spec file:
`playwright/tests/api/public/not-found.spec.ts`.

Test cases:

- [TC-ERR-16](../../../test/FT-1/test-cases/TC-ERR-16-TK-4-unknown-path.md)
- [TC-ERR-17](../../../test/FT-1/test-cases/TC-ERR-17-TK-4-unknown-api-version.md)
- [TC-ERR-18](../../../test/FT-1/test-cases/TC-ERR-18-TK-4-near-miss-path.md)
- [TC-ERR-22](../../../test/FT-1/test-cases/TC-ERR-22-TK-4-outside-backend.md)
- [TC-ERR-23](../../../test/FT-1/test-cases/TC-ERR-23-TK-4-token-on-unknown-path.md)

## Acceptance criteria

```gherkin
Scenario: The cases pass against the backend
  Given the backend is running with default settings
  When I run "npm run test:api:public"
  Then a test titled with each case ID above and tagged @api passes, without a login

Scenario: The not-found response is asserted in one place
  When I search playwright/ for "ERR_NOT_FOUND"
  Then the expected body is defined once
```

## Verification

Run with Node v22.19.0 and npm 10.9.3. The task targets Node 26 LTS, so these runs are on an
older Node than the target.

| Scenario | Command | Observed result | Node / npm |
| --- | --- | --- | --- |
| The cases pass against the backend | `npx playwright test --list --project=api-public -g "TC-ERR-(16\|17\|18\|22\|23)"` | Listed 14 tests, covering the five case IDs | v22.19.0 / 10.9.3 |
| The cases pass against the backend | `npm run test:api:public` (no `.env`, no `AUTH0_*` variable, backend already running on :8000) | 21 passed; no `setup` project, no browser | v22.19.0 / 10.9.3 |
| The cases pass against the backend | Mutation checks: change the message text, the status, one `TC-ERR-18` row and one `TC-ERR-22` row, one at a time | The matching tests failed each time; edits undone and 21 passed again | v22.19.0 / 10.9.3 |
| The cases pass against the backend | Raw listener that logs each request line and headers | Paths were sent as written, including `/backend//v0/health` and `/BACKEND/v0/health`, and `Authorization: Bearer abc` for `TC-ERR-23` | v22.19.0 / 10.9.3 |
| The cases pass against the backend | `npm run test:api:public` with the backend down (unused port 8097) | Exit code 1; output has `ECONNREFUSED` and `GET http://localhost:8097/backend/v0/nope` | v22.19.0 / 10.9.3 |
| The not-found response is asserted in one place | `grep -rn "Page not Found" playwright --include=*.ts` | One line, in `not-found.ts` | v22.19.0 / 10.9.3 |

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [x] Acceptance criteria checked, and `npm run check` passes
- [x] Each case has status `Automated` in
      [the mapping](../../../../playwright/test-cases/functional/README.md) and its
      `Automated test` field names the spec file
