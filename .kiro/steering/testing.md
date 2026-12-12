---
inclusion: always
---

# Test design

Rules for the functional test design and test cases in `docs/test/`. The traceability and
ID rules in [AGENTS.md](../../AGENTS.md) still apply.

## What to design

| Area | Test design covers | Automated later with |
| --- | --- | --- |
| Backend | Functional API tests only: black-box, over HTTP | Playwright `request`, tag `@api` |
| Frontend | End-to-end tests only: through the browser | Playwright browser, tag `@e2e` |

Automate the cases as described in
[playwright/design/design.md](../../playwright/design/design.md) and record each one in
[playwright/test-cases/](../../playwright/test-cases/README.md).

Unit test code stays next to the code under test and gets no test design. Its case
documents, when written, go in the feature's `unit-tests/` folder. Performance tests (k6)
are planned separately.

## Test basis

- Backend: [backend/api/openapi.yaml](../../backend/api/openapi.yaml), the API contract in
  [product.md](product.md), and the Acceptance Criteria.
- Frontend: the pages in [product.md](product.md), the Acceptance Criteria, and the API
  spec for what the backend returns.
- Expected results come from the spec, not from what the code does today. If the spec is
  silent or unclear, record an open question in the test design and mark the test case
  `Blocked`. Do not guess.

## Folder layout

```text
docs/test/
└── <FT-id>/
    ├── test-design.md
    ├── test-cases/
    │   └── TC-<AREA>-<nn>-<TK-id or ST-id>-<test-case-name>.md
    └── unit-tests/
        └── TC-<AREA>-<nn>-<TK-id or ST-id>-<test-case-name>.md
```

- One test design per feature. A new task or story with API or UI behaviour extends it.
- One file per test case, in both folders. The file name carries the test case ID and the task or story it
  comes from; the folder carries the feature.
- `unit-tests/` holds the case documents for unit tests and tooling checks. They are not part
  of the functional test design.

Example: `docs/test/FT-1/test-cases/TC-ERR-16-TK-4-unknown-path.md`.

A task with no API or UI behaviour (lint setup, Dockerfile) needs no functional test
design.

## Contents

`test-design.md` starts with its header table and then a **Table of contents** that links
every `##` and `###` section. Keep it in step when sections change. Then:

1. Scope and out of scope, naming the tasks or stories covered.
2. Test basis (links).
3. Techniques and the model they produce (partitions, boundaries, decision table, state
   transitions).
4. Coverage: each Acceptance Criterion mapped to test case IDs.
5. Open questions.

Test case files: each has an ID, feature, task or story and AC, type, priority, automation
status, preconditions, test data, steps and expected result.

Each case links to its task or story, and to any other task it checks (`Related tasks`). The
task or story links back to the case file.

IDs are unique across the repository. Continue the numbering of an existing area, including
IDs already used by unit tests.
