# TK-10 backend-build workflow (publish image on merge)

| Field | Value |
| --- | --- |
| Issue | [#31](https://github.com/vietvuh/hello-software-testing/issues/31) |
| Feature | [FT-1](../FT-1-backend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-DEL-02, REQ-DEL-03, REQ-DEL-04, REQ-DEL-07 |
| Depends on | TK-7 |
| Estimate | M |

## Description

`.github/workflows/backend-build.yml`, on `push` to `main` with `paths: backend/**` (a
paths filter is fine here; it is not a required check):

- `docker/login-action` to `ghcr.io` with `GITHUB_TOKEN`; `permissions: packages: write,
  contents: read`.
- `docker/build-push-action` with Buildx cache, pushing
  `ghcr.io/vietvuh/hello-software-testing/be:<full commit SHA>` and `:latest`.
- After the first publish, the package visibility is set to public (manual, repo admin) so
  Compose can pull without login.

## Acceptance criteria

```gherkin
Scenario: Image published on merge
  Given a PR changing backend/ is merged to main at commit <sha>
  When backend-build finishes
  Then ghcr.io/vietvuh/hello-software-testing/be:<sha> exists
  And ghcr.io/vietvuh/hello-software-testing/be:latest points to the same digest

Scenario: No build for other changes
  Given a merge to main changes only docs/
  Then backend-build does not run

Scenario: Published image works
  When I pull and run ghcr.io/vietvuh/hello-software-testing/be:latest
  Then GET /backend/v0/health returns 200
```
