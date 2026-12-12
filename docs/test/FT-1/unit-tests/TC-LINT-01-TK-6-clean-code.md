# TC-LINT-01 Clean code passes lint

A manual, command-based check, run in `backend/` unless stated otherwise. No Go test code
is involved.

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-6](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-6-lint-and-make-targets.md), scenario "Clean code passes lint" |
| Requirement | REQ-DEL-06 |
| Type | Positive |
| Priority | High |
| Level | Static analysis (command) |
| Verified by | `make lint`, `make fmt`, `git status --short` |

- **Preconditions:** `backend/.golangci.yml` exists; Go toolchain and network access to download the pinned golangci-lint; working tree has the committed code only.
- **Test data:** the committed backend code.
- **Steps:**
  1. Run `make lint`.
  2. Run `make fmt`.
  3. Run `git status --short`.
- **Expected result:** `make lint` exits 0 with no findings; `make fmt` changes no file, so `git status --short` shows no new modifications.
