# Requirements Document

## Introduction

TK-32 is the first task of FT-14 (Playwright project initialization and layout). It defines the Playwright project on paper before any code exists: the design documents in `playwright/design/`, the `playwright/README.md`, the mapping from `docs/test/` cases to Playwright specs in `playwright/test-cases/`, and the links from `AGENTS.md` and `.kiro/steering/` that lead agents and developers to them (REQ-TST-08, REQ-TST-09, REQ-PRC-01).

Most of these artifacts were drafted in earlier commits ("Design Playwright", "Setup test cases"). This spec therefore turns the TK-32 acceptance scenarios into checkable requirements, verifies the existing artifacts against them, and closes the gaps. TK-33 (scaffold), TK-34 (lint and format) and TK-35 (first API test) are separate specs and are out of scope here.

Scope is `playwright/` and `docs/` only, as AGENTS.md "Scope of work" requires. `AGENTS.md` and `.kiro/steering/` links already exist; they are verified and changed only if a link is missing or broken.

Sources: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-32-playwright-design-and-mapping.md`, `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-playwright-project-layout.md`, `AGENTS.md`, `.kiro/steering/playwright.md`, `.kiro/steering/testing.md`, `docs/requirements/testing.md`.

## Glossary

- **Playwright_Design**: The documents `playwright/design/product.md`, `playwright/design/tech.md` and `playwright/design/design.md`.
- **Playwright_README**: The file `playwright/README.md`.
- **Case_File**: A test case document matching `docs/test/<FT-id>/test-cases/TC-*.md`. Documents in `unit-tests/` folders are not Case_Files for this spec.
- **Mapping**: The tables in `playwright/test-cases/functional/README.md` and `playwright/test-cases/e2e/README.md`, with the rules in `playwright/test-cases/README.md`.
- **Mapping_Row**: One table row of the Mapping, with columns Test case, Behaviour, Priority, Spec file, Task and Status.
- **Entry_Points**: `AGENTS.md`, `.kiro/steering/playwright.md` and the other files in `.kiro/steering/` that mention Playwright.
- **Steering_File**: `.kiro/steering/playwright.md`, loaded for paths matching `playwright/**`.
- **TK_32_Document**: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-32-playwright-design-and-mapping.md`.

## Requirements

### Requirement 1: Entry points lead to the design

**User Story:** As an AI agent or developer, I want to be led to `playwright/design/` from the places I start, so that I follow the agreed Playwright design.

#### Acceptance Criteria

1. THE AGENTS.md file SHALL link to `playwright/README.md`, to `playwright/design/` and to the "Adding a test case" section of `playwright/design/design.md`.
2. WHEN a file under `playwright/` is in use with Kiro, THE Steering_File SHALL include `playwright/design/product.md`, `playwright/design/tech.md` and `playwright/design/design.md` as file references.
3. THE Steering_File SHALL state that work stays inside `playwright/` plus the `docs/` traceability updates.
4. THE `.kiro/steering/tech.md`, `.kiro/steering/design.md` and `.kiro/steering/testing.md` files SHALL each link to `playwright/design/`.
5. THE `README.md` file at the repository root SHALL link to `playwright/README.md`.
6. THE Entry_Points SHALL contain only links that resolve to existing files and headings.

### Requirement 2: Design documents define layout and steps

**User Story:** As a student, I want one place that shows the project layout and how to add a test case, so that I can follow the process from case to automated test.

#### Acceptance Criteria

1. THE Playwright_Design SHALL consist of `product.md`, `tech.md` and `design.md` in `playwright/design/`.
2. THE `playwright/design/design.md` file SHALL contain a "Project layout" section that shows the folders `design/`, `test-cases/`, `src/` and `tests/` with the subfolders `setup/`, `api/{public,secured}/` and `e2e/{public,secured}/`.
3. THE `playwright/design/design.md` file SHALL contain an "Adding a test case" section whose steps run from story and Acceptance Criteria, through design, mapping, folder choice and automation, to run and status update.
4. THE Playwright_Design SHALL define the five Playwright projects `setup`, `api-public`, `api-auth`, `e2e-public` and `e2e-auth`.
5. THE `playwright/design/design.md` file SHALL start with a table of contents that links every `##` section.
6. THE `playwright/design/product.md` file SHALL list the requirements it covers, including REQ-TST-08, REQ-TST-09 and REQ-PRC-01.
7. THE Playwright_README SHALL describe the purpose, the folder contents, the build and run commands, and link to `playwright/design/`.
8. THE Playwright_Design SHALL state that the suite is not scaffolded yet and that its code is the pattern to follow, until TK-33 creates the project.

### Requirement 3: Every functional and E2E case is mapped

**User Story:** As a lecturer, I want every designed test case to appear exactly once in the mapping, so that students can trace each case to its automated test.

#### Acceptance Criteria

1. FOR ALL Case_Files in `docs/test/*/test-cases/`, THE Mapping SHALL contain exactly one Mapping_Row whose Test case column links that Case_File.
2. THE Mapping SHALL contain no Mapping_Row that links a file outside `docs/test/*/test-cases/`.
3. FOR ALL Mapping_Rows, THE Priority column SHALL equal the Priority field of the linked Case_File.
4. FOR ALL Mapping_Rows, THE Task column SHALL link an existing task document.
5. FOR ALL Mapping_Rows, THE Status column SHALL hold one of `Not yet`, `Automated`, `Blocked` or `Manual`.
6. THE Mapping SHALL list backend Case_Files in `playwright/test-cases/functional/README.md` and frontend Case_Files in `playwright/test-cases/e2e/README.md`.
7. WHEN no Case_File exists for a feature that needs end-to-end cases, THE `playwright/test-cases/e2e/README.md` file SHALL name that feature in its list of features that will need end-to-end cases.
8. THE `playwright/test-cases/README.md` file SHALL define the columns, the status values and the rules that every case has exactly one row and every Playwright test title starts with a mapped test case ID.
9. THE Mapping SHALL show `Not yet` for every case until a test with that ID exists, since no spec exists before TK-35.

### Requirement 4: Design stays consistent with the traceability rules

**User Story:** As a maintainer, I want the Playwright design to agree with AGENTS.md and the steering rules, so that agents get one consistent instruction.

#### Acceptance Criteria

1. THE `playwright/design/design.md` "Adding a test case" section SHALL state that the test case is written in `docs/test/` before the automated test.
2. THE `playwright/design/design.md` "Adding a test case" section SHALL require the test title format `TC-<AREA>-<nn> <behaviour> @api` or `@e2e`.
3. THE Playwright_Design SHALL state that API tests carry the tag `@api` and E2E tests carry the tag `@e2e`.
4. THE Playwright_Design SHALL state that unit test and tooling cases in `docs/test/<FT-id>/unit-tests/` are not mapped.
5. THE `playwright/design/tech.md` file SHALL name `npm run check` as the single command for format, lint and type check, matching the FT-14 acceptance scenarios.
6. THE `playwright/design/tech.md` file SHALL name `npm run test:api:public` as the script that runs the public API suite, matching the FT-14 acceptance scenarios.

### Requirement 5: Task traceability and completion

**User Story:** As a lecturer, I want the TK-32 task document to show its own verification, so that students can see how a documentation task is checked and closed.

#### Acceptance Criteria

1. THE TK_32_Document SHALL list, for each of its three acceptance scenarios, the check that verifies it and the artifact that satisfies it.
2. WHEN every acceptance scenario of TK-32 is verified, THE TK_32_Document SHALL show its status as `Done` and its Definition of done boxes as checked, except the box for green CI on a merged pull request, which remains unchecked until the pull request merges.
3. WHEN the TK_32_Document status changes, THE FT-14 feature document SHALL show the same status in its task table.
4. THE Playwright_Design SHALL stay unchanged in meaning for TK-33, TK-34 and TK-35, whose specs add code under `playwright/` later.
5. THE TK-32 changes SHALL touch only files under `playwright/`, `docs/` and `.kiro/specs/`, plus `AGENTS.md` or `.kiro/steering/` links only if Requirement 1 finds a missing link.
