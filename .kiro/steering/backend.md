---
inclusion: fileMatch
fileMatchPattern: "backend/**"
---

# Backend steering

When working on anything under `backend/`, follow the backend design documents. They are
the source of truth for the backend and must be updated in the same change when the backend
changes. Work only inside `backend/` (see AGENTS.md "Scope of work").

#[[file:backend/design/product.md]]
#[[file:backend/design/tech.md]]
#[[file:backend/design/design.md]]

API contract: `backend/api/openapi.yaml` (readable version `backend/api/README.md`).
