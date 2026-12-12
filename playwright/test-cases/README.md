# Test case mapping

The link between the test cases designed in [`docs/test/`](../../docs/test/) and the
Playwright tests that automate them.

| Folder                              | Maps                                | To                      |
| ----------------------------------- | ----------------------------------- | ----------------------- |
| [functional/](functional/README.md) | Functional API test cases (backend) | `playwright/tests/api/` |
| [e2e/](e2e/README.md)               | End-to-end test cases (frontend)    | `playwright/tests/e2e/` |

```text
Story (AC) -> docs/test/<FT-id>/test-cases/TC-*.md -> mapping row here -> tests/**.spec.ts
```

## What goes here

Only the mapping. Steps, test data and expected results stay in `docs/test/`, so there is one
place to change them. Unit test and tooling cases in `docs/test/<FT-id>/unit-tests/` are not
listed: Playwright does not run them.

## Columns

| Column    | Meaning                                                           |
| --------- | ----------------------------------------------------------------- |
| Test case | ID, linked to the case file                                       |
| Behaviour | Short title                                                       |
| Priority  | From the case file                                                |
| Spec file | Path under `playwright/`; planned until the status is `Automated` |
| Task      | The task that automates the case                                  |
| Status    | See below                                                         |

| Status      | Meaning                                                    |
| ----------- | ---------------------------------------------------------- |
| `Not yet`   | Designed, no test written                                  |
| `Automated` | A test with this ID in its title exists and runs           |
| `Blocked`   | The case is blocked on an open question in its test design |
| `Manual`    | Deliberately not automated; say why in the row             |

## Rules

1. Every case in `docs/test/*/test-cases/` has exactly one row here.
2. Every Playwright test title starts with a test case ID that has a row here.
3. A pull request that adds or changes a case or a test updates the row and the case file's
   `Automated test` field in the same change.
4. A removed case keeps its ID retired; IDs are never reused.

To add one, follow [Adding a test case](../design/design.md#adding-a-test-case).
