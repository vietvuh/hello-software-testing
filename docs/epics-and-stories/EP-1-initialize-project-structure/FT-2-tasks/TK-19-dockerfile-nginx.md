# TK-19 Frontend Dockerfile and nginx config

| Field        | Value                                                              |
| ------------ | ------------------------------------------------------------------ |
| Issue        | [#40](https://github.com/vietvuh/hello-software-testing/issues/40) |
| Feature      | [FT-2](../FT-2-frontend-application-layout.md)                     |
| Status       | Done                                                               |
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
  The image never contains a `config.json`.

Decisions (spec `ft-2-frontend-dockerfile-nginx`, DEC-A to DEC-F):

- DEC-A: no entrypoint script and no startup warning. A container without a mounted
  `config.json` starts and answers `GET /config.json` with `404`; nginx logs each failed
  open at `error` level.
- DEC-B: the image supports a read-only root filesystem with a writable `/tmp`.
- DEC-C: the Content-Security-Policy has no `connect-src`, because the Auth0 domain and
  backend URL are unknown at build time. `worker-src 'self' blob:` is needed for the Auth0
  SDK's inline refresh-token worker.
- DEC-D: the build stage deletes `config.json` and `config.json.tmp` from `dist/`, so
  neither ends up in the image.
- DEC-E: the bind-mount pitfall (Docker creates a directory when the host path is missing)
  is documented in the frontend README only.
- DEC-F: no test asserts `HEAD /config.json`.

Out of scope: `docker-compose.yml` wiring (EP-3), the `frontend-build` workflow (TK-22),
and Playwright tests.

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

Scenario: AC 1.1 Image builds
  When I run "docker build -t hello-fe frontend/"
  Then the build completes with exit code 0

Scenario: AC 1.2 Build stage base image
  Given the Dockerfile build stage
  Then it uses the node:26-alpine base image

Scenario: AC 1.3 Corepack and frozen lockfile
  Given the Dockerfile build stage
  Then it enables pnpm through Corepack
  And it installs dependencies with "pnpm install --frozen-lockfile"

Scenario: AC 1.4 Build output
  Given the Dockerfile build stage
  Then it produces dist/ with "pnpm build"

Scenario: AC 1.5 Runtime stage base image
  Given the Dockerfile runtime stage
  Then it uses the nginxinc/nginx-unprivileged:stable-alpine base image

Scenario: AC 1.6 Only build output and nginx config in the image
  Given the built image
  Then it holds only dist/ and the files from frontend/docker/
  And it contains no node, pnpm, source code or node_modules

Scenario: AC 1.7 Source label
  When I run "docker inspect hello-fe"
  Then the label org.opencontainers.image.source is the repository URL

Scenario: AC 1.8 Exposed port
  When I run "docker inspect hello-fe"
  Then the image exposes 5173/tcp

Scenario: AC 2.1 Listens on 5173
  Given a container started with a mounted config.json
  Then nginx listens on port 5173

Scenario: AC 2.2 Index at root
  When I request GET /
  Then the status is 200
  And the body is the build's index.html

Scenario: AC 2.3 Hashed asset served
  When I request an existing hashed file under /assets/
  Then the status is 200
  And the body is the file content

Scenario: AC 2.4 Gzip
  When I request the index, a JavaScript asset or a CSS asset with "Accept-Encoding: gzip"
  Then the response has "Content-Encoding: gzip"

Scenario: AC 3.1 SPA route fallback
  When I request /some/path
  Then the status is 200
  And the body is index.html

Scenario: AC 3.2 Missing asset
  When I request /assets/missing.js
  Then the status is 404
  And the body is not index.html

Scenario: AC 4.1 Hashed asset cache
  When I request a hashed asset
  Then Cache-Control is "public, max-age=31536000, immutable"

Scenario: AC 4.2 Index not cached
  When I request /index.html, or / or /some/path
  Then Cache-Control is "no-store"

Scenario: AC 4.3 Config not cached
  Given a mounted config.json
  When I request /config.json
  Then Cache-Control is "no-store"

Scenario: AC 5.1 No config.json in the image
  Given the built image
  Then /usr/share/nginx/html/config.json does not exist

Scenario: AC 5.2 Build context excludes local config
  Given frontend/.dockerignore
  Then it excludes public/config.json
  And the build context sent to Docker does not contain it

Scenario: AC 5.3 Build output has no config.json
  Given a config.json exists in frontend/public/ on the build machine
  When I build the image
  Then the image's docroot contains no config.json

Scenario: AC 5.4 Mounted config served
  Given I mount a config.json with backendUrl http://example.test:8000
  When I request GET /config.json
  Then the status is 200
  And Content-Type is application/json
  And the body is byte-identical to the mounted file

Scenario: AC 5.5 Config change without restart
  Given a running container with a mounted config.json
  When I change the content of the mounted file
  Then the next GET /config.json returns the new content
  And the container was not restarted

Scenario: AC 5.6 Missing config returns 404
  Given a container started without a config mount
  When I request GET /config.json
  Then the status is 404
  And the body is not index.html

Scenario: AC 5.7 Other methods on config
  When I send POST or PUT to /config.json
  Then the status is 405

Scenario: AC 5.8 Start without config
  When I start a container without a config mount
  Then nginx starts and serves GET / with status 200
  And GET /config.json returns 404

Scenario: AC 6.1 Non-zero UID
  Given a running container
  Then the nginx processes run as a user with a non-zero UID

Scenario: AC 6.2 Non-root USER
  When I run "docker inspect hello-fe"
  Then the image user is 101

Scenario: AC 6.3 Read-only root filesystem
  Given a container started with "--read-only --tmpfs /tmp" and a mounted config.json
  When I request / and /config.json
  Then both return 200

Scenario: AC 7.1 X-Content-Type-Options
  When I request a path answered with 200, 404 or 405
  Then the response has "X-Content-Type-Options: nosniff"

Scenario: AC 7.2 X-Frame-Options
  When I request a path answered with 200, 404 or 405
  Then the response has "X-Frame-Options: DENY"

Scenario: AC 7.3 Referrer-Policy
  When I request a path answered with 200, 404 or 405
  Then the response has "Referrer-Policy: strict-origin-when-cross-origin"

Scenario: AC 7.4 Content-Security-Policy
  When I request index.html
  Then Content-Security-Policy contains script-src 'self', worker-src 'self' blob:, object-src 'none', base-uri 'self' and frame-ancestors 'none'
  And it contains no connect-src directive

Scenario: AC 7.5 No nginx version
  When I request any path
  Then the Server header does not contain a version number

Scenario: AC 8.1 Dockerignore entries
  Given frontend/.dockerignore
  Then it excludes node_modules, dist, coverage, .git and public/config.json

Scenario: AC 8.2 Local env files
  Given frontend/.dockerignore
  Then it excludes .env*.local

Scenario: AC 8.3 config.json.tmp removed
  Given a config.json.tmp exists in the build output
  When I build the image
  Then the docroot contains no config.json.tmp
```
