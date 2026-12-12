# TK-32 Playwright design documents, test case mapping and steering

| Field | Value |
| --- | --- |
| Issue | [#55](https://github.com/vietvuh/hello-software-testing/issues/55) |
| Feature | [FT-14](../FT-14-playwright-project-layout.md) |
| Status | In progress |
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

## Definition of done

- [ ] Code and docs merged through a PR with green CI
- [ ] Acceptance criteria checked
