# Process and repository requirements

| ID | Requirement | Source | Status | Covered by |
| --- | --- | --- | --- | --- |
| REQ-PRC-01 | The repo follows the agreed layout: `.kiro/specs`, `.kiro/steering` (product, tech, design), `.github/workflows`, `docs/` (epics-and-stories, design, test), `backend/`, `frontend/`, `playwright/` (moved out of `test/`, DEC-24), `test/` (grafana-k6), Docker Compose file at the root. | S1, S18 | Agreed | README, AGENTS.md; folders created by their features |
| REQ-PRC-02 | `README.md` introduces the purpose of the course and the repository. | S1 | Agreed | Done (README.md) |
| REQ-PRC-03 | `AGENTS.md` defines the layout, rules and purpose of the project. | S1 | Agreed | Done (AGENTS.md) |
| REQ-PRC-04 | Kiro steering files `product.md`, `tech.md`, `design.md` describe the product, stack and design. | S1 | Agreed | Done (`.kiro/steering/`) |
| REQ-PRC-05 | `docs/epics-and-stories/README.md` lists all epics with descriptions; epics and features grow over time. | S4 | Agreed | Done (backlog index) |
| REQ-PRC-06 | The backlog is designed and reviewed in repo docs first; it is synced to GitHub Project https://github.com/users/vietvuh/projects/2 only when the product owner asks. | S5 | Agreed | Process (sync not yet requested) |
| REQ-PRC-07 | The guest talk outline is kept under `docs/` and linked from the README. | S6 | Agreed | Done (`docs/talk/`) |
| REQ-PRC-08 | Requirements are listed in `docs/requirements/` before they become epics and features. | S7 | Agreed | This folder |
| REQ-PRC-09 | Reference guides are kept in `docs/references/`; the Auth0 guide is the design reference for FT-3. | R1 | Agreed | Done (`docs/references/`) |
| REQ-PRC-10 | Backend tasks are implemented and considered only within `backend/`, frontend tasks only within `frontend/`; documented in AGENTS.md with limited exceptions. | S14 | Agreed | AGENTS.md |
| REQ-PRC-11 | Each service has `README.md` (intro, references, local build guide) and `design/` (`product.md`, `tech.md`, `design.md`), linked from `.kiro/steering` and AGENTS.md. | S14 | Agreed | Done (`backend/`, `frontend/`) |
