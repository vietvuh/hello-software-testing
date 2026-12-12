# Testing requirements

What the example must demonstrate for the guest talk (T1).

| ID | Requirement | Source | Status | Covered by |
| --- | --- | --- | --- | --- |
| REQ-TST-01 | Epics and features are designed, then broken down into stories and tasks, in `docs/epics-and-stories/`. | S1, S4 | Agreed | Backlog structure (`docs/epics-and-stories/`) |
| REQ-TST-02 | Test design follows the features and tickets (Acceptance Criteria); test cases are defined per feature in `docs/test/`. | S1 | Agreed | Not yet |
| REQ-TST-03 | Functional tests (API calls) are automated with Playwright in `playwright/` (location changed from `test/playwright/`, 2026-12-12, DEC-24). | S1, S18 | Agreed | FT-14 (project setup), FT-1 (TK-36 to 40); other suites not yet |
| REQ-TST-04 | E2E tests (full flow, UI to backend) are automated with Playwright in `playwright/` (location changed from `test/playwright/`, 2026-12-12, DEC-24). | S1, S18 | Agreed | FT-14 (project setup), FT-2 (TK-41 to 45); other suites not yet |
| REQ-TST-05 | Performance tests are automated with Grafana k6 in `test/grafana-k6/`. | S1 | Agreed | Not yet |
| REQ-TST-06 | `test/README.md` explains the purpose of the test folder. | S1 | Agreed | FT-7 |
| REQ-TST-07 | Signed-in automated tests can obtain Auth0 tokens without a person logging in. | Derived from REQ-TST-04 and REQ-APP-06 | Open (OQ-07) | Not yet |
| REQ-TST-08 | `playwright/test-cases/` maps every test case in `docs/test/` to its Playwright test, for functional and E2E cases. | S18 | Agreed | FT-14, `playwright/test-cases/` |
| REQ-TST-09 | `playwright/design/` (`product.md`, `tech.md`, `design.md`) and `playwright/README.md` define the purpose, stack, layout and how to add tests, linked from `.kiro/steering` and AGENTS.md. | S18 | Agreed | FT-14, `playwright/`, AGENTS.md, `.kiro/steering/playwright.md` |
