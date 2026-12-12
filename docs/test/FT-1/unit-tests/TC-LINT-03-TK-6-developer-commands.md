# TC-LINT-03 Developer commands

A manual, command-based check, run in `backend/` unless stated otherwise. No Go test code
is involved.

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-6](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-6-lint-and-make-targets.md), scenario "Developer commands" |
| Related tasks | [TK-2](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-2-openapi-spec.md), [TK-7](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-7-dockerfile.md) |
| Requirement | REQ-DEL-06 |
| Type | Positive |
| Priority | High |
| Level | Build pipeline (command) |
| Verified by | `make ci` |

- **Preconditions:** Go and Node available (`api-check` needs Node); network access; committed code.
- **Test data:** `backend/Makefile`.
- **Steps:**
  1. Run `make ci`.
  2. Read the output for the order of steps.
  3. Check the Makefile for a `docker-build` target and a separate format-check target.
- **Expected result:** exit 0; steps run in the order tidy, lint, test, vuln, build, api-check; the Makefile has no `docker-build` target (delivered by TK-7) and no separate format-check target (the format check is part of `lint`).
