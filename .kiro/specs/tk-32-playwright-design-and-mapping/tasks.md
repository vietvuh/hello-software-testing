# Implementation Plan: TK-32 Playwright design documents, test case mapping and steering

## Overview

The design documents, README, mapping and links already exist. These tasks verify them against the requirements, close the two small gaps found (REQ-PRC-01 in `product.md`, the `unit-tests/` rule in `design.md`) and record the result in the task documents. All edits stay in `playwright/` and `docs/`. The work is Markdown only, so there are no code, property or unit test tasks.

## Tasks

- [x] 1. Verify the existing artifacts
  - [x] 1.1 Verify entry-point links and link resolution (checks C1, C2)
    - Confirm `AGENTS.md`, `.kiro/steering/playwright.md`, `tech.md`, `design.md`, `testing.md` and the root `README.md` link as Requirement 1 states
    - Run a shell loop over relative links in those files and in `playwright/**/*.md`; confirm each target exists and `#adding-a-test-case` exists in `playwright/design/design.md`
    - Fix a missing or broken link in the file that holds it
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6_
  - [x] 1.2 Verify the design content (check C3)
    - Confirm `playwright/design/design.md` has the table of contents, "Project layout", the five projects and "Adding a test case" with the steps and the title format
    - Confirm `product.md` and `tech.md` exist, `tech.md` has `npm run check` and `test:api:public`, and `README.md` covers purpose, contents, build, run and adding a test
    - Confirm the "not scaffolded yet" notes are present
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 2.5, 2.7, 2.8, 4.1, 4.2, 4.3, 4.5, 4.6_
  - [x] 1.3 Verify the mapping (checks C4, C5, C6)
    - For every `docs/test/*/test-cases/TC-*.md`, count rows in `playwright/test-cases/functional/README.md` and `e2e/README.md`; expect exactly 1 each (18 cases today)
    - Compare each row's Priority with its Case_File, check Task links resolve and Status values are valid and `Not yet`
    - Confirm `e2e/README.md` has no rows and lists FT-4, FT-8, FT-10, FT-11, FT-12, FT-13
    - Fix any row in the mapping file; the Case_File is the source for Priority
    - _Requirements: 3.1, 3.2, 3.3, 3.4, 3.5, 3.6, 3.7, 3.8, 3.9_

- [x] 2. Close the documentation gaps
  - [x] 2.1 Add REQ-PRC-01 to `playwright/design/product.md`
    - In "Requirements covered", add `REQ-PRC-01` to the list and keep the existing IDs
    - _Requirements: 2.6_
  - [x] 2.2 State the `unit-tests/` rule in `playwright/design/design.md`
    - Add a row to the "Layout rules" table: unit test and tooling cases live in `docs/test/<FT-id>/unit-tests/` and are not mapped, because Playwright does not run them
    - Keep the table of contents unchanged; no new section
    - _Requirements: 2.2, 4.4_

- [x] 3. Checkpoint - Ensure all checks pass
  - Re-run checks C2, C4 and C5 after tasks 2.1 and 2.2; ensure all pass, ask the user if questions arise.

- [x] 4. Record the result in the task documents
  - [x] 4.1 Update the TK-32 task document
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-32-playwright-design-and-mapping.md`, add a "Verification" table: for each of the three scenarios, the check (with the shell command used) and the artifact that satisfies it
    - Set `Status` to `Done`; tick the Definition of done box for acceptance criteria; leave "merged through a PR with green CI" unchecked
    - _Requirements: 5.1, 5.2_
  - [x] 4.2 Update the FT-14 feature document
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-playwright-project-layout.md`, set the TK-32 row Status to `Done`
    - _Requirements: 5.3_

- [x] 5. Final checkpoint - Confirm scope and traceability
  - Run `git status --short`; confirm changed files are only under `playwright/`, `docs/` and `.kiro/specs/` (or a link fix per task 1.1)
  - Confirm TK-33, TK-34 and TK-35 documents were not changed; ensure all checks pass, ask the user if questions arise.
  - _Requirements: 5.4, 5.5_

## Notes

- No tasks are marked optional: verification and the two edits are the deliverable.
- TK-33 (scaffold), TK-34 (lint, format) and TK-35 (first API test) each get their own spec; do not start them here.
- The design has no Correctness Properties section, so there are no property test tasks.
- Tasks 2.1 and 2.2 edit different files, so they can run in the same wave; tasks 4.1 and 4.2 likewise.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2", "1.3"] },
    { "id": 1, "tasks": ["2.1", "2.2"] },
    { "id": 2, "tasks": ["3"] },
    { "id": 3, "tasks": ["4.1", "4.2"] },
    { "id": 4, "tasks": ["5"] }
  ]
}
```
