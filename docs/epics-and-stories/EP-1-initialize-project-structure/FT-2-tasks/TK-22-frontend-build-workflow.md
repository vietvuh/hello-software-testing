# TK-22 frontend-build workflow (publish image on merge)

| Field | Value |
| --- | --- |
| Issue | [#43](https://github.com/vietvuh/hello-software-testing/issues/43) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Draft |
| Requirements | REQ-DEL-02, REQ-DEL-03, REQ-DEL-04, REQ-DEL-09 |
| Depends on | TK-19 |
| Estimate | M |

## Description

`.github/workflows/frontend-build.yml`, on `push` to `main` with
`paths: ['frontend/**', '.github/workflows/frontend-build.yml']`:

- `permissions: contents: read, packages: write`; `docker/login-action` to `ghcr.io` with
  `GITHUB_TOKEN`.
- `docker/metadata-action`: tags = full commit SHA and `latest` (same as backend), OCI
  labels including the source repo.
- `docker/setup-buildx-action` + `docker/build-push-action` (`context: frontend`,
  `push: true`, GHA cache). Multi-arch and image scanning are optional.
- After the first publish, the repo admin sets the package visibility to public so Compose
  can pull it without login.

## Acceptance criteria

```gherkin
Scenario: Image published on merge
  Given a PR changing frontend/ is merged to main at commit <sha>
  When frontend-build finishes
  Then ghcr.io/vietvuh/hello-software-testing/fe:<sha> exists
  And ghcr.io/vietvuh/hello-software-testing/fe:latest points to the same digest

Scenario: No build for other changes
  Given a merge to main changes only backend/ or docs/
  Then frontend-build does not run

Scenario: Published image works
  When I run the published image with a mounted config.json on port 5173
  Then the app loads and uses the mounted config
```
