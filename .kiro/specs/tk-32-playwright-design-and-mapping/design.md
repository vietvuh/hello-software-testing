# Design Document

## Overview

TK-32 is a documentation task. The Playwright design documents, README, test case mapping, `AGENTS.md` links and Kiro steering file already exist (commits "Design Playwright" and "Setup test cases"). This design therefore does three things:

- Defines how each TK-32 acceptance scenario is verified against the existing artifacts.
- Lists the gaps found when the artifacts were compared with the requirements.
- Specifies the small edits that close the gaps and record the result in the task documents.

No application code, test code or configuration is added. Scope is `playwright/` and `docs/`, plus `.kiro/specs/`.

### Existing artifacts (checked on 2026-12-12 against the working tree)

| Artifact | State | Requirements |
| --- | --- | --- |
| `playwright/design/product.md`, `tech.md`, `design.md` | Present. `design.md` has a table of contents, "Project layout", "Adding a test case" and the five projects | 2.1 to 2.5, 4.1 to 4.3, 4.5, 4.6 |
| `playwright/README.md` | Present: purpose, what is where, build, run, adding a test | 2.7 |
| `playwright/test-cases/README.md`, `functional/README.md`, `e2e/README.md` | Present. 18 Case_Files in `docs/test/FT-1/test-cases/`, 18 rows in `functional/`, none in `e2e/` (feature list instead) | 3.1 to 3.9 |
| `AGENTS.md` | Links `playwright/README.md`, `playwright/design/` and "Adding a test case" | 1.1 |
| `.kiro/steering/playwright.md` | `fileMatch` on `playwright/**`, includes the three design files, states the scope | 1.2, 1.3 |
| `.kiro/steering/tech.md`, `design.md`, `testing.md`; root `README.md` | Each links the Playwright design or README | 1.4, 1.5 |
| TK_32_Document, FT-14 task table | Status `In progress`, Definition of done unchecked | 5.2, 5.3 |

### Gaps to close

| Gap | Requirement | Fix |
| --- | --- | --- |
| `playwright/design/product.md` "Requirements covered" omits REQ-PRC-01, which the TK-32 task lists. REQ-PRC-01 and DEC-24 (confirmed by the user) place the Playwright project in `playwright/` at the repo root, out of `test/`, which keeps only k6 | 2.6 | Add REQ-PRC-01 to the list |
| The design documents never say that `unit-tests/` cases are not covered by Playwright and not mapped (only `test-cases/README.md` does). Confirmed by the user: unit tests stay next to the code (`go test`, Vitest) | 4.4 | Add one row to the "Layout rules" table in `design.md`: cases in `docs/test/<FT-id>/unit-tests/` are not automated with Playwright and get no row in `playwright/test-cases/` |
| TK_32_Document has no `## Verification` section (finished FT-1 tasks have one) and shows `In progress`; the TK-32 row in the FT-14 feature file shows the same | 5.1, 5.2, 5.3 | Add a verification table with one row per acceptance scenario, set status `Done` in both files, tick "Acceptance criteria checked", leave "merged through a PR with green CI" unticked until the PR merges |

Any further gap found while running the checks is fixed in the artifact that has it, in the smallest way, and recorded in the TK_32_Document.

## Architecture

The traceability chain this task makes navigable, from the AGENTS.md rule set:

```mermaid
flowchart LR
    A[AGENTS.md and steering] -->|links| D[playwright/design]
    D -->|Adding a test case| C[docs/test case file]
    C -->|one row| M[playwright/test-cases mapping]
    M -->|spec file, status| S[tests/**.spec.ts, TK-35 onward]
```

Verification is a read-only pass in the order of the diagram: entry points, design content, mapping. Fixes are applied after the pass, then the task documents are updated last, so their status reflects the verified state.

## Components and Interfaces

There is no code interface. The "components" are documents and the checks that tie them together.

### Checks

| Check | Command or method | Satisfies |
| --- | --- | --- |
| C1 Entry-point links | Open `AGENTS.md`, `.kiro/steering/*.md` and the root `README.md`; confirm the links named in Requirement 1 | 1.1 to 1.5 |
| C2 Link resolution | Shell loop over every relative `](path)` link in the Entry_Points, `playwright/**/*.md` and the heading anchor `#adding-a-test-case`; each target must exist | 1.6 |
| C3 Design content | Read `design.md` headings, the layout block, the five project names; `grep` for `npm run check`, `test:api:public`, `@api`, `@e2e` | 2.1 to 2.8, 4.1 to 4.6 |
| C4 Mapping completeness | For each `docs/test/*/test-cases/TC-*.md`, count rows starting `\| [<ID>]` in the two mapping files; expect 1. Count rows not matching a Case_File; expect 0 | 3.1, 3.2, 3.6, 3.9 |
| C5 Mapping fields | Compare the Priority column with the `Priority` field of each Case_File; check each Task link resolves; check Status is one of the four values | 3.3 to 3.5 |
| C6 E2E placeholder | Confirm `e2e/README.md` has no rows and lists FT-4, FT-8, FT-10, FT-11, FT-12 and FT-13 | 3.7 |
| C7 Scope | `git status --short` shows only paths under `playwright/`, `docs/`, `.kiro/specs/`, plus any link fix in `AGENTS.md` or `.kiro/steering/` | 5.5 |

Checks are run by hand with `bash` and `grep`; no script is committed (YAGNI). The TK_32_Document records the commands used so a reader can repeat them.

### Document edits

1. `playwright/design/product.md`, section "Requirements covered": add `REQ-PRC-01` to the list.
2. `playwright/design/design.md`, section "Layout rules": add a row `Unit test and tooling cases | docs/test/<FT-id>/unit-tests/, not mapped, Playwright does not run them`.
3. `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-tasks/TK-32-playwright-design-and-mapping.md`: add a "Verification" table (scenario, check, artifact), set `Status` to `Done`, tick the Definition of done boxes except the CI box.
4. `docs/epics-and-stories/EP-1-initialize-project-structure/FT-14-playwright-project-layout.md`: set the TK-32 row Status to `Done`.

Decision: the TK-32 status is `Done` before the pull request merges, with the "merged through a PR with green CI" box left unchecked, because the task's own work is complete and the box records a later event. This matches how AGENTS.md ties status to the pull request without blocking on it.

## Data Models

The mapping row is the only structured record:

| Column | Source | Rule |
| --- | --- | --- |
| Test case | Case_File name | Link text is the ID; target is the Case_File |
| Behaviour | Case_File title | Short |
| Priority | Case_File `Priority` field | Equal to it |
| Spec file | Planned path under `playwright/` | `tests/api/public/<resource>.spec.ts` for public API cases |
| Task | The task that automates the case | Link resolves |
| Status | `Not yet`, `Automated`, `Blocked`, `Manual` | `Not yet` for all rows until TK-35 and TK-36 to TK-40 |

## Error Handling

There are no runtime errors. Failure modes of the verification and the response:

| Failure | Response |
| --- | --- |
| A Case_File has no row, or has two | Add or remove the row in the correct mapping file (Requirement 3.1) |
| Priority differs between row and Case_File | The Case_File wins; fix the row (`testing.md`: one place for case content) |
| A link does not resolve | Fix the link in the file that holds it; if the target was renamed, update every reference |
| A design statement contradicts AGENTS.md or steering | Fix the Playwright_Design to match AGENTS.md; raise a question in the TK_32_Document if the rule itself looks wrong |
| A needed change falls outside `playwright/` or `docs/` | Stop and record it as a separate task (AGENTS.md "Scope of work") |

## Testing Strategy

Property-based testing does not apply. The deliverable is Markdown documentation, there is no function with inputs and outputs, and the "for all Case_Files" statements in Requirement 3 are finite checks over 18 files that a shell loop covers exactly. The Correctness Properties section is therefore omitted.

Verification uses the example-based checks C1 to C7 above, mapped to the three TK-32 scenarios:

| Scenario | Checks |
| --- | --- |
| Agents and developers find the design | C1, C2 |
| Every functional and E2E test case is mapped | C4, C5, C6 |
| Layout and steps are defined | C3 |

No automated test case is added to `docs/test/`: TK-32 has no API or UI behaviour, so `testing.md` requires no functional test design for it.
