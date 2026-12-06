# Testing requirements

What the example must demonstrate for the guest talk (T1).

| ID | Requirement | Source | Status | Covered by |
| --- | --- | --- | --- | --- |
| REQ-TST-01 | Epics and features are designed, then broken down into stories and tasks, in `docs/epics-and-stories/`. | S1, S4 | Agreed | Backlog structure (`docs/epics-and-stories/`) |
| REQ-TST-02 | Test design follows the features and tickets (Acceptance Criteria); test cases are defined per feature in `docs/test/`. | S1 | Agreed | Not yet |
| REQ-TST-03 | Functional tests (API calls) are automated with Playwright in `test/playwright/`. | S1 | Agreed | Not yet |
| REQ-TST-04 | E2E tests (full flow, UI to backend) are automated with Playwright in `test/playwright/`. | S1 | Agreed | Not yet |
| REQ-TST-05 | Performance tests are automated with Grafana k6 in `test/grafana-k6/`. | S1 | Agreed | Not yet |
| REQ-TST-06 | `test/README.md` explains the purpose of the test folder. | S1 | Agreed | Not yet |
| REQ-TST-07 | Signed-in automated tests can obtain Auth0 tokens without a person logging in. | Derived from REQ-TST-04 and REQ-APP-06 | Open (OQ-07) | Not yet |
