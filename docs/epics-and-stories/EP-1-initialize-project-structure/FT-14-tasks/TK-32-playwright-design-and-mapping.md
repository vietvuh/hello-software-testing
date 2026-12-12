# TK-32 Playwright design documents, test case mapping and steering

| Field | Value |
| --- | --- |
| Issue | [#55](https://github.com/vietvuh/hello-software-testing/issues/55) |
| Feature | [FT-14](../FT-14-playwright-project-layout.md) |
| Status | Done |
| Requirements | REQ-TST-08, REQ-TST-09, REQ-PRC-01 |
| Depends on | — |
| Estimate | M |

## Description

Define the Playwright project before any code is written:

- [playwright/design/](../../../../playwright/design/): `product.md`, `tech.md`, `design.md`.
- [playwright/README.md](../../../../playwright/README.md).
- [playwright/test-cases/](../../../../playwright/test-cases/README.md): mapping from
  `docs/test/` cases to specs, functional and E2E.
- Links from `AGENTS.md`, `.kiro/steering/playwright.md` and the other steering files.

## Acceptance criteria

```gherkin
Scenario: Agents and developers find the design
  When I read AGENTS.md or work on a file under playwright/ with Kiro
  Then I am led to playwright/design/

Scenario: Every functional and E2E test case is mapped
  Given the case files in docs/test/*/test-cases/
  Then each has exactly one row in playwright/test-cases/

Scenario: Layout and steps are defined
  When I open playwright/design/design.md
  Then it shows the project layout and how to add a test case
```

## Verification

TK-32 delivers documentation only and has no API or UI behaviour, so it has no test case
in `docs/test/`. Each scenario is checked with the shell commands below.

| Scenario | Check | Verified by |
| --- | --- | --- |
| Agents and developers find the design | C1 entry-point links: open `AGENTS.md`, `.kiro/steering/*.md` and the root `README.md` and confirm each links to `playwright/design/` | [AGENTS.md](../../../../AGENTS.md), [playwright.md](../../../../.kiro/steering/playwright.md) and [README.md](../../../../README.md) link to [playwright/design/](../../../../playwright/design/) |
| Agents and developers find the design | C2 link resolution: shell loop over every relative `](path)` link in the entry-point files and `playwright/**/*.md`, plus the `#adding-a-test-case` anchor; every target must exist | Loop reports no missing target, so every link in the entry points and in [playwright/](../../../../playwright/README.md) resolves |
| Every functional and E2E test case is mapped | C4 row count: for each `docs/test/*/test-cases/TC-*.md`, count rows starting `\| [<ID>]` in `playwright/test-cases/functional/README.md` and `e2e/README.md` (loop with `grep -c`); expect 1 per case, and 0 rows without a case file | [functional/README.md](../../../../playwright/test-cases/functional/README.md) holds exactly one row per case file |
| Every functional and E2E test case is mapped | C5 row fields: compare the Priority column with the case file, check each Task link resolves and Status is one of the four allowed values | Same mapping files; no mismatch reported |
| Every functional and E2E test case is mapped | C6 E2E placeholder: confirm `e2e/README.md` has no rows and lists FT-4, FT-8, FT-10, FT-11, FT-12 and FT-13 | [e2e/README.md](../../../../playwright/test-cases/e2e/README.md) |
| Layout and steps are defined | C3 design content: read the `design.md` headings and layout block, and `grep` for `npm run check`, `test:api:public`, `@api`, `@e2e` and `Adding a test case` | [playwright/design/design.md](../../../../playwright/design/design.md) shows the layout and [Adding a test case](../../../../playwright/design/design.md#adding-a-test-case) |

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [x] Acceptance criteria checked
