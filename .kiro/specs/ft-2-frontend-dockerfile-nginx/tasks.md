# Implementation Plan: Frontend Dockerfile and nginx config (TK-19)

## Overview

Create the nginx configuration and `.dockerignore`, then the multi-stage Dockerfile, then verify the built image with `docker run` and `curl`, then update the frontend docs and the backlog. All work stays in `frontend/` and `docs/`. The image never contains `config.json`; the verification covers a mounted file and a missing one. Property-based tests do not apply (see the design, Testing Strategy), so there are no property test tasks.

## Tasks

- [x] 1. Add the nginx configuration and build context filter
  - [x] 1.1 Create `frontend/.dockerignore`
    - Exclude `node_modules`, `dist`, `coverage`, `.git`, `.env*.local`, `public/config.json`, `*.tsbuildinfo`, `Dockerfile`, `.dockerignore` as in the design
    - Keep `public/config.json.tmp` in the context (the build stage deletes it)
    - _Requirements: 5.2, 8.1, 8.2_

  - [x] 1.2 Create `frontend/docker/security-headers.conf`
    - Three `add_header ... always` lines: `X-Content-Type-Options "nosniff"`, `X-Frame-Options "DENY"`, `Referrer-Policy "strict-origin-when-cross-origin"`
    - _Requirements: 7.1, 7.2, 7.3_

  - [x] 1.3 Create `frontend/docker/nginx.conf`
    - `server_tokens off`, gzip settings (types: CSS, JavaScript, JSON, SVG; HTML is compressed by default), `listen 5173` for IPv4 and IPv6, `root /usr/share/nginx/html`
    - Server-level include of the security headers snippet
    - `location = /config.json`: methods other than `GET`, `HEAD`, `OPTIONS` return `405`; include the snippet; `Cache-Control: no-store` with `always`; `try_files $uri =404`
    - `location /assets/`: include the snippet; `Cache-Control: public, max-age=31536000, immutable` without `always`; `try_files $uri =404`
    - `location = /index.html`: include the snippet; `Cache-Control: no-store` with `always`; the `Content-Security-Policy` header from the design (`script-src 'self'`, `worker-src 'self' blob:`, `object-src 'none'`, `base-uri 'self'`, `frame-ancestors 'none'`, no `connect-src`) with `always`
    - `location /`: `try_files $uri /index.html`
    - Add a short comment above each location, as in the design sketch
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 4.1, 4.2, 4.3, 5.4, 5.6, 5.7, 7.4, 7.5_

- [x] 2. Create the multi-stage Dockerfile
  - [x] 2.1 Create `frontend/Dockerfile`
    - Build stage `node:26-alpine`: enable pnpm through Corepack (install Corepack first if the image lacks it), copy `package.json`, `pnpm-lock.yaml`, `pnpm-workspace.yaml`, `.npmrc` and `scripts/`, run `pnpm install --frozen-lockfile`, copy the rest, run `pnpm build`, then `rm -f dist/config.json dist/config.json.tmp`
    - Runtime stage `nginxinc/nginx-unprivileged:stable-alpine`: label `org.opencontainers.image.source` with the repository URL, copy `docker/nginx.conf` to `/etc/nginx/conf.d/default.conf`, copy `docker/security-headers.conf` to `/etc/nginx/snippets/security-headers.conf`, copy `dist/` to `/usr/share/nginx/html`, `USER 101`, `EXPOSE 5173`
    - If Corepack cannot be installed on Node 26 or the install step fails on lifecycle scripts, stop and report the finding instead of changing requirement 1.3 or the lockfile policy
    - _Requirements: 1.1, 1.2, 1.3, 1.4, 1.5, 1.6, 1.7, 1.8, 5.1, 5.3, 6.2, 8.3_

- [x] 3. Checkpoint - Review the configuration files
  - Run `docker build -t hello-fe frontend/` once. Ensure it succeeds, ask the user if questions arise.

- [x] 4. Verify the image behaviour
  - [x] 4.1 Verify the image contents and metadata (checks V1, V2, V3, V4, V16)
    - Build `docker build -t hello-fe frontend/` while `frontend/public/config.json` exists and confirm exit code 0
    - Confirm the image lists no `config.json` and no `config.json.tmp` in `/usr/share/nginx/html`, and has no `node` or `pnpm` binary
    - Confirm with `docker inspect` the source label, `5173/tcp` and user `101`
    - Confirm from the build output that the context size excludes `node_modules` and `public/config.json`
    - _Requirements: 1.1, 1.6, 1.7, 1.8, 5.1, 5.2, 5.3, 6.2, 8.1, 8.2, 8.3_

  - [x] 4.2 Verify serving, caching, compression and headers with a mounted config (checks V5 to V9, V11, V14)
    - Create a temporary `config.json` with `backendUrl` `http://example.test:8000` and run `docker run -d --rm -p 5173:5173 -v <file>:/usr/share/nginx/html/config.json:ro hello-fe`
    - With `curl -si`: `/` returns `200` with `no-store` and the CSP header; a hashed asset from `index.html` returns `200` with the immutable header; `/some/path` returns a body equal to `/`; `/assets/missing.js` returns `404`
    - With `Accept-Encoding: gzip`: the index, JS asset and CSS asset return `Content-Encoding: gzip`
    - `/config.json` returns `200`, `Content-Type: application/json`, `Cache-Control: no-store` and a body equal to the file (`cmp`); after rewriting the file in place the next request returns the new body without a restart
    - `POST` and `PUT` to `/config.json` return `405`
    - The `200`, `404` and `405` responses all carry the three security headers, and the `Server` header has no version; if the `405` lacks them, apply the fallback in the design and re-check
    - Stop the container and remove the temporary file
    - _Requirements: 2.1, 2.2, 2.3, 2.4, 3.1, 3.2, 4.1, 4.2, 4.3, 5.4, 5.5, 5.7, 7.1, 7.2, 7.3, 7.4, 7.5_

  - [x] 4.3 Verify missing config, non-root and read-only root (checks V10, V12, V13)
    - Run without a mount: `curl -si /config.json` returns `404`, the body is not `index.html`, and `docker logs` shows the failed `open()` of `/usr/share/nginx/html/config.json`; `/` still returns `200`
    - Run with a bind mount of a missing host path (Docker creates a directory): `/config.json` returns `404`
    - `docker exec <container> id -u` prints a non-zero UID and the nginx worker processes run as that user
    - Run with `--read-only --tmpfs /tmp` and a mounted config: the container starts, and `/` and `/config.json` return `200`
    - Stop all containers and remove temporary files
    - If any check fails, fix `frontend/Dockerfile` or `frontend/docker/` and rerun the affected checks
    - _Requirements: 5.6, 5.8, 6.1, 6.3_

- [x] 5. Update documentation and backlog
  - [x] 5.1 Update the frontend design documents
    - `frontend/design/design.md`: add `docker/security-headers.conf` to the project layout, mark `docker-entrypoint.sh` as not created, and add a "Container image" section with the routing and response contract from this design
    - `frontend/design/tech.md`: update the Container row (non-root, read-only root with writable `/tmp`, CSP without `connect-src`), state in "Runtime configuration" that the image has no `config.json` and that a missing mount returns `404`, and replace the "set in TK-19" wording with the final tags
    - _Requirements: 9.2_

  - [x] 5.2 Update `frontend/README.md`
    - Section 5: remove "(works after TK-19)", keep the `docker build` and `docker run` example, add a read-only variant (`--read-only --tmpfs /tmp`)
    - Add the pitfall note: a missing host path makes Docker create a directory at the mount point and the app shows the configuration error with the 404 hint
    - Add a short "Troubleshooting" row for the same case if the README has a troubleshooting table
    - _Requirements: 5.6, 6.3, 9.2_

  - [x] 5.3 Update the TK-19 task file
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-19-dockerfile-nginx.md`, add one Given/When/Then scenario per acceptance criterion of `requirements.md` (groups 1 to 8), keeping the four existing scenarios
    - Set the Status field to `Done`
    - Reflect decisions DEC-A to DEC-F in the Description (no entrypoint script, `config.json.tmp` removed, CSP without `connect-src`)
    - _Requirements: 9.1_

  - [x] 5.4 Update the FT-2 feature backlog table
    - In `docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md`, change the TK-19 row status from `Draft` to `Done`
    - _Requirements: 9.1_

- [x] 6. Final checkpoint - Confirm everything is consistent
  - Ensure the verification results match the documented behaviour, ask the user if questions arise.

## Notes

- No tasks are optional: the verification tasks replace unit and property tests because the feature is configuration.
- Check V15 (no CSP violation in a real browser against a real Auth0 configuration) cannot be automated in this spec. Run it by hand once the image is available, and report any violation.
- Out of scope: `docker-compose.yml` wiring (EP-3), the `frontend-build` workflow (TK-22), Playwright cases for the image, and the optional `docker-entrypoint.sh`.
- Task 5.3 sets TK-19 to `Done`; do it only after task 4 passes.

## Task Dependency Graph

```json
{
  "waves": [
    { "id": 0, "tasks": ["1.1", "1.2"] },
    { "id": 1, "tasks": ["1.3"] },
    { "id": 2, "tasks": ["2.1"] },
    { "id": 3, "tasks": ["3"] },
    { "id": 4, "tasks": ["4.1"] },
    { "id": 5, "tasks": ["4.2"] },
    { "id": 6, "tasks": ["4.3"] },
    { "id": 7, "tasks": ["5.1", "5.2", "5.3", "5.4"] },
    { "id": 8, "tasks": ["6"] }
  ]
}
```
