# TC-LINT-04 Line endings

A manual, command-based check, run in `backend/` unless stated otherwise. No Go test code
is involved.

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-6](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-6-lint-and-make-targets.md), scenario "Line endings" |
| Requirement | REQ-CON-07 |
| Type | Boundary |
| Priority | Medium |
| Level | Repository configuration (command) |
| Verified by | `git ls-files --eol` in a scratch repository |

- **Preconditions:** root `.gitattributes` contains `* text=auto eol=lf`.
- **Test data:** a text file with CRLF line endings, created in a temporary directory outside the repository.
- **Steps:**
  1. Run `git init` in the temporary directory and copy in the `.gitattributes`.
  2. Write a file with CRLF line endings and run `git add` on it.
  3. Run `git ls-files --eol`.
  4. Delete the temporary directory.
- **Expected result:** the index column shows `i/lf` for the file. In the real repository, `git ls-files --eol` also shows no tracked file as `i/crlf` or `i/mixed`.
