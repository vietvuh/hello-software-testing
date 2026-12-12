# Requirements

Everything agreed (or still being discussed) about the example app, captured **before** it
becomes epics and features. This is the top of the traceability chain:

```text
Requirement (REQ-*) -> Epic (EP-n) -> Feature (FT-n) -> Story (ST-n, AC) -> Task -> Test case -> Automated test
```

Requirements come from the product owner's discussions. When a new requirement is raised,
add it here first, then create or update the epics and features that cover it.

## Files

| File | IDs | Contents |
| --- | --- | --- |
| [functional.md](functional.md) | `REQ-APP-nn` | What the backend and frontend do, and authentication |
| [delivery.md](delivery.md) | `REQ-DEL-nn` | Containers, registry, local run, CI |
| [testing.md](testing.md) | `REQ-TST-nn` | Test design and test automation the example must show |
| [non-functional.md](non-functional.md) | `REQ-NFR-nn`, `REQ-CON-nn` | Quality attributes and technology constraints |
| [process.md](process.md) | `REQ-PRC-nn` | How the repo, docs and backlog are organised |
| [decisions.md](decisions.md) | `DEC-nn`, `OQ-nn` | Decision log and open questions |

## Rules

- IDs are permanent: never reused or renumbered. Add new ones at the end of their table.
- A changed requirement keeps its ID; note the change and source. A replaced one is marked
  `Superseded by <ID>`; a dropped one `Dropped`. Never delete rows.
- Every requirement names its **source** (see below) and a **status**:
  - `Agreed`: confirmed by the product owner.
  - `Proposed`: our reading or suggestion, waiting for confirmation.
  - `Open`: needs a decision, see [decisions.md](decisions.md).
  - `Superseded` / `Dropped`.
- **Covered by** lists the epics and features that deliver it. `Not yet` means no epic
  exists yet; it is a gap to plan.

## Sources

| ID | Date | What |
| --- | --- | --- |
| S1 | 2026-12-06 | Original project spec from the product owner (app, APIs, pages, stack, repo layout, CI) |
| S2 | 2026-12-06 | Withdrawn (earlier GitHub-only design, replaced by S3) |
| S3 | 2026-12-06 | Auth0 is the IdP with the user pool; Auth0 issues tokens, backend only verifies the JWT |
| S4 | 2026-12-06 | Epics and features breakdown (project structure, OpenAPI, CI, GHCR `be`/`fe`, Auth0 app, landing page) |
| S5 | 2026-12-06 | Keep the backlog in repo docs for review; sync to GitHub Project later |
| S6 | 2026-12-06 | Add the guest talk outline under `docs/` and link it from the README |
| S7 | 2026-12-06 | Keep requirements in `docs/requirements/` before epics and features |
| S8 | 2026-12-06 | Epic for environment and deployment: local Docker Compose only, and run tests locally |
| S9 | 2026-12-06 | Epic for authentication and authorization: frontend login via Auth0 Authorization Code flow, backend verifies JWT with Auth0 |
| S10 | 2026-12-06 | Epic for the Profile page: redirect to Login when not signed in, show user information from the JWT when signed in |
| S11 | 2026-12-06 | Silent login: reuse an existing Auth0 session on fresh page loads, added to EP-4 |
| S12 | 2026-12-06 | Backend design reference for FT-1; readable Markdown version of the OpenAPI spec |
| S13 | 2026-12-06 | Answers: "Welcome" spelling, Echo v5 in the design doc, spec in `backend/api/`, Kubernetes as future design |
| S14 | 2026-12-06 | Frontend design reference and `frontend/design/`; keep backend and frontend tasks inside their own folders |
| S15 | 2026-12-06 | Answers: `backendUrl`, `config.json` in `frontend/public/` injected at runtime, Node 26 LTS |
| S16 | 2026-12-11 | Frontend port changes from 3000 to 5173 |
| S17 | 2026-12-12 | The frontend is on a different host, so the backend must support CORS and preflight, configurable by environment variables and `.env` file |
| S18 | 2026-12-12 | Playwright suite in a root `playwright/` folder with its own design documents (steering), a test case mapping and a README; browser login with the Authorization Code flow for signed-in tests |
| R1 | 2026-12-06 | [Auth0 Getting Started](../references/Auth0-Getting-Started.md) (design reference for Auth0 setup) |
| R2 | 2026-12-06 | [Backend tech stack and layout](../references/backend-techstack-and-layout.md) (design reference for FT-1) |
| R3 | 2026-12-06 | [Frontend tech stack and layout](../references/frontend-techstack-and-layout.md) (design reference for FT-2) |
| T1 | 2026-12-01 | Guest talk outline ([docs/talk/](../talk/software-testing-in-industry-guest-talk.md)) |

## Coverage summary

| Requirement group | Covered by | Gaps (no epic yet) |
| --- | --- | --- |
| Public welcome API and landing page | EP-2 (FT-4, FT-5), EP-1 (FT-1 OpenAPI) | — |
| Login, silent login, logout, token verification | EP-4 (FT-8, FT-9, FT-13), FT-3 (Auth0 setup) | — |
| Personal greeting and signed-in top bar | EP-2 (FT-12) | — |
| Profile page | EP-5 (FT-10, FT-11) | — |
| Health check and not-found handling | FT-1 (TK-4, TK-5) | — |
| CORS for a frontend on another origin | FT-1 (TK-31), FT-5 | — |
| Project structure, CI, images | EP-1 (FT-1, FT-2) | — |
| Local environment and running tests locally | EP-3 (FT-6, FT-7) | — |
| Test design, Playwright, k6 suites | EP-1 (FT-14 Playwright project setup, REQ-TST-08, 09; FT-1 functional tests TK-36 to 40), EP-3 (FT-7 local runner only) | REQ-TST-02 to 05, 07, REQ-NFR-03 |

Full per-requirement coverage is in each file's **Covered by** column.
