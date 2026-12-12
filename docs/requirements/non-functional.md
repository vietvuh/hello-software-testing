# Non-functional requirements and constraints

## Quality attributes

| ID | Requirement | Source | Status | Covered by |
| --- | --- | --- | --- | --- |
| REQ-NFR-01 | After login, the access token and refresh token are kept in browser memory only, for security (no local or session storage). | S1 | Agreed | FT-8 |
| REQ-NFR-02 | No secrets (client secrets, signing keys, test passwords, tokens) are committed to the repo or put in `config.json`. | Derived (S1, public repo) | Proposed | FT-2, FT-3 |
| REQ-NFR-03 | `/hello` and `/greeting` keep p95 latency under 500 ms and error rate under 1% under the k6 load profile. | Derived from T1 | Proposed (targets to confirm) | Not yet |
| REQ-NFR-04 | The frontend look follows Material Design 3 guidance (https://m3.material.io/get-started). | S4, R3 | Agreed (MUI with M3 theme, DEC-14) | FT-2 |
| REQ-NFR-05 | Example code stays small and readable, because students read it on slides. | Derived from T1 | Proposed | All |

## Technology constraints

| ID | Constraint | Source | Status | Covered by |
| --- | --- | --- | --- | --- |
| REQ-CON-01 | Backend: Go with the Echo framework (v5, DEC-09). | S1, S4 | Agreed | FT-1 |
| REQ-CON-02 | Frontend: ReactJS with Material UI. | S1, S4 | Agreed | FT-2 |
| REQ-CON-03 | Identity provider: Auth0, with its own user pool. | S3, R1 | Agreed | FT-3 |
| REQ-CON-04 | Functional and E2E testing: Playwright. | S1 | Agreed | FT-14 (project setup) |
| REQ-CON-05 | Performance testing: Grafana k6. | S1 | Agreed | Not yet |
| REQ-CON-06 | CI: GitHub Actions; registry: GitHub Packages. | S1 | Agreed | FT-1, FT-2 |
| REQ-CON-07 | Source files use Unix line endings; indentation displays as 2 columns (Go keeps tabs as gofmt requires, shown as 2 columns; YAML, JSON and Markdown use 2 spaces). | R2 | Agreed | FT-1 (TK-6) |
