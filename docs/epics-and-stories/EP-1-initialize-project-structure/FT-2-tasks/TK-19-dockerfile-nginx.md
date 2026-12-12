# TK-19 Frontend Dockerfile and nginx config

| Field        | Value                                                              |
| ------------ | ------------------------------------------------------------------ |
| Issue        | [#40](https://github.com/vietvuh/hello-software-testing/issues/40) |
| Feature      | [FT-2](../FT-2-frontend-application-layout.md)                     |
| Status       | Draft                                                              |
| Requirements | REQ-DEL-01, REQ-APP-12                                             |
| Depends on   | TK-15, TK-17                                                       |
| Estimate     | M                                                                  |

## Description

- `frontend/Dockerfile`: build stage `node:26-alpine` (Corepack, frozen lockfile,
  `pnpm build`); runtime `nginxinc/nginx-unprivileged:stable-alpine`, copy `dist/`.
  OCI label `org.opencontainers.image.source` = repo URL.
- `frontend/docker/nginx.conf`: `listen 5173`; `try_files $uri /index.html`; long
  cache for hashed `/assets/*`; `Cache-Control: no-store` for `index.html` and
  `config.json`; gzip; basic security headers.
- `.dockerignore` (`node_modules`, `dist`, `coverage`, `.git`, `public/config.json`).
  Note (from TK-15): `public/config.json` is a git-ignored local file that Vite copies
  into `dist/`; it must be excluded so a developer's local config never ends up in the
  image. Also make nginx return a real 404 for a missing `/config.json` (an exact
  `location = /config.json` without the SPA fallback), so the app shows the 404 hint.
- `config.json` replaced at runtime by mounting a file at
  `/usr/share/nginx/html/config.json` (Compose bind mount, Kubernetes ConfigMap).

## Acceptance criteria

```gherkin
Scenario: Image runs on port 5173
  When I run "docker build -t hello-fe frontend/" and "docker run -p 5173:5173 hello-fe"
  Then http://localhost:5173 serves the app

Scenario: Runtime config mount
  Given I mount a config.json with backendUrl http://example.test:8000
  When I open the app
  Then GET /config.json returns the mounted file with Cache-Control: no-store

Scenario: Deep link
  When I request http://localhost:5173/some/path
  Then index.html is returned

Scenario: Non-root
  Then the container runs as a non-root user
```
