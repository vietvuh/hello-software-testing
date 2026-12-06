# Delivery requirements

| ID | Requirement | Source | Status | Covered by |
| --- | --- | --- | --- | --- |
| REQ-DEL-01 | Backend and frontend are each packaged as a Docker image, with Dockerfiles in `backend/` and `frontend/`. | S1 | Agreed | FT-1, FT-2 |
| REQ-DEL-02 | GitHub Packages is the image registry: `ghcr.io/vietvuh/hello-software-testing/be` and `ghcr.io/vietvuh/hello-software-testing/fe`. | S1, S4 | Agreed | FT-1, FT-2 |
| REQ-DEL-03 | Images are tagged with the git commit hash and also overwrite the `latest` tag. | S1 | Agreed | FT-1, FT-2 |
| REQ-DEL-04 | CI runs on GitHub Actions. | S1 | Agreed | FT-1, FT-2 |
| REQ-DEL-05 | A Docker Compose file runs frontend (port 3000 by default) and backend (port 8000 by default) locally. | S1 | Agreed | Not yet |
| REQ-DEL-06 | `backend-pr`: on a PR to `main` that changes `backend/`, run unit tests and static analysis (lint); the PR cannot merge if either fails. | S1, S4 | Agreed | FT-1 |
| REQ-DEL-07 | `backend-build`: when backend code is merged to `main`, build the backend image and push it to the registry. | S1, S4 | Agreed | FT-1 |
| REQ-DEL-08 | `frontend-pr`: on a PR to `main` that changes `frontend/`, run unit tests and static analysis (lint); the PR cannot merge if either fails. | S1, S4 | Agreed | FT-2 |
| REQ-DEL-09 | `frontend-build`: when frontend code is merged to `main`, build the **frontend** image and push it to the registry. | S1, S4 | Agreed (S1 said "Backend image", read as frontend, OQ-01) | FT-2 |
