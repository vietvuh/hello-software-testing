# Design Document

## Overview

TK-19 packages the React SPA in `frontend/` as a Docker image. A Node build stage compiles the app with pnpm. A runtime stage based on `nginxinc/nginx-unprivileged:stable-alpine` serves the build output on port 5173 as a non-root user.

The image never contains `config.json`. The file is mounted at `/usr/share/nginx/html/config.json` when the container starts (Docker bind mount, Compose volume, Kubernetes ConfigMap), so one image serves every environment. When the mount is missing, nginx returns a real `404` for `/config.json`, and the SPA shows its "Configuration error" screen with the 404 hint (TK-15).

The deliverables are `frontend/Dockerfile`, `frontend/docker/nginx.conf`, `frontend/docker/security-headers.conf`, `frontend/.dockerignore`, and updates to the frontend docs. Nothing outside `frontend/` and `docs/` changes.

### Design decisions

| Decision | Rationale | Requirements |
| --- | --- | --- |
| Start without a config mount and return `404` (DEC-A) | The SPA already renders a clear error for a 404. Failing the container would hide it and crash-loop on Kubernetes. No entrypoint script is needed. | 5.6, 5.8 |
| `nginx-unprivileged` runtime, `USER 101` | Runs without root, listens on a port above 1024, and writes only to `/tmp`. | 6.1, 6.2, 6.3 |
| Read-only root filesystem supported (DEC-B) | The base image keeps pid and temp paths under `/tmp`. A writable `/tmp` is enough. The verification task confirms it. | 6.3 |
| CSP without `connect-src` (DEC-C) | The Auth0 domain and backend URL are runtime values unknown at build time. Restricting `connect-src` to guesses would break the app. The policy still blocks foreign scripts, plugins, base-tag injection and framing. | 7.4 |
| `worker-src 'self' blob:` | `@auth0/auth0-react` with refresh tokens and memory cache runs token calls in a worker created from a blob. Without `blob:` the worker is blocked and renewal fails. | 7.4 |
| No `style-src` or `img-src` directive | MUI (Emotion) injects inline styles, and the profile page shows the Auth0 picture from an external host. | 7.4 |
| Delete `config.json` and `config.json.tmp` from `dist/` in the build stage (DEC-D) | Only the mounted file defines configuration. The `rm` is a second guard if a local `public/config.json` ever reaches the build. | 5.1, 5.3, 8.3 |
| Exact-match `location = /config.json` without `try_files`, plus `if (-d $request_filename) { return 404; }` | Prevents the SPA fallback from returning `index.html` for a missing file. A directory at the mount point (bind mount of a missing host path, DEC-E) is caught by the `-d` test. `try_files $uri =404` was dropped in task 4.3; with it, a missing file does not log the `open() ... failed` line that requirement 5.8 expects. | 5.6, 5.8 |
| Security headers in an included snippet | In nginx, `add_header` in a `location` replaces all inherited `add_header` directives. Each location that sets `Cache-Control` therefore includes the same snippet. | 4, 7 |
| `Cache-Control` on `/assets/` without `always` | nginx then adds it only to success and redirect statuses, so a `404` for a missing asset is not marked immutable. | 3.2, 4.1 |

## Architecture

```mermaid
flowchart LR
    subgraph Build_Stage [Build stage: node:26-alpine]
        A[package.json, pnpm-lock.yaml] --> B[pnpm install --frozen-lockfile]
        C[src, public, index.html] --> D[pnpm build]
        B --> D
        D --> E[dist/]
        E --> F[rm config.json, config.json.tmp]
    end
    subgraph Runtime_Stage [Runtime stage: nginx-unprivileged]
        G[/usr/share/nginx/html/]
        H[/etc/nginx/conf.d/default.conf/]
        I[/etc/nginx/snippets/security-headers.conf/]
        J[(config.json mount)]
    end
    F -->|COPY --from=build| G
    K[docker/nginx.conf] --> H
    L[docker/security-headers.conf] --> I
    J -.->|at run time| G
    Client[Browser or curl :5173] --> H
```

Request routing inside nginx:

```mermaid
flowchart TD
    R[Request] --> M{path}
    M -->|= /config.json| C{method GET, HEAD, OPTIONS?}
    C -->|no| C405[405]
    C -->|yes| CF{file exists?}
    CF -->|yes| C200[200 JSON, no-store]
    CF -->|no| C404[404]
    M -->|/assets/*| AS{file exists?}
    AS -->|yes| A200[200, immutable cache]
    AS -->|no| A404[404]
    M -->|= /index.html or /| I200[200 index.html, no-store, CSP]
    M -->|other| O{file exists?}
    O -->|yes| F200[200 file]
    O -->|no| I200
```

## Components and Interfaces

### `frontend/Dockerfile`

```dockerfile
# syntax=docker/dockerfile:1

FROM node:26-alpine AS build
WORKDIR /app
# Node 26 no longer bundles Corepack; install it, then let it pick the pnpm
# version from "packageManager" in package.json.
RUN npm install --global corepack && corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY scripts ./scripts
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build \
 && rm -f dist/config.json dist/config.json.tmp

FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
LABEL org.opencontainers.image.source="https://github.com/vietvuh/hello-software-testing"
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
USER 101
EXPOSE 5173
```

Notes for the implementer:

- The `prepare` script (`scripts/prepare.mjs`) installs Husky and must not fail where `.git` is absent. It is copied before install for that reason. If `pnpm install` still fails on lifecycle scripts, check `pnpm-workspace.yaml`; do not weaken `--frozen-lockfile`.
- Node 26 may not ship Corepack. If `npm install --global corepack` fails or Corepack cannot fetch pnpm, record the finding and ask before using another install method, because requirement 1.3 names Corepack.
- The tags `node:26-alpine` and `nginx-unprivileged:stable-alpine` are required by TK-19. Dependabot (TK-23) tracks them.
- `COPY` creates `/etc/nginx/snippets`, which the base image does not have.
- The base image's `default.conf` is replaced, so nginx does not also listen on 8080.

### `frontend/docker/nginx.conf`

The base image's main config includes `/etc/nginx/conf.d/*.conf` inside the `http` block, so http-level directives are allowed here.

```nginx
server_tokens off;

gzip on;
gzip_vary on;
gzip_min_length 256;
gzip_types text/css text/javascript application/javascript application/json image/svg+xml;

server {
    listen 5173;
    listen [::]:5173;
    server_name _;

    root /usr/share/nginx/html;
    index index.html;

    include /etc/nginx/snippets/security-headers.conf;

    # Runtime configuration: mounted at run time, never part of the image.
    location = /config.json {
        if ($request_method !~ ^(GET|HEAD|OPTIONS)$) {
            return 405;
        }
        # A bind mount of a missing host path makes Docker create a directory here.
        if (-d $request_filename) {
            return 404;
        }
        include /etc/nginx/snippets/security-headers.conf;
        add_header Cache-Control "no-store" always;
    }

    # Vite hashed files: cache for a year, never fall back to index.html.
    location /assets/ {
        include /etc/nginx/snippets/security-headers.conf;
        add_header Cache-Control "public, max-age=31536000, immutable";
        try_files $uri =404;
    }

    # Entry document: reached directly, from "/", and from the SPA fallback.
    location = /index.html {
        include /etc/nginx/snippets/security-headers.conf;
        add_header Cache-Control "no-store" always;
        add_header Content-Security-Policy "script-src 'self'; worker-src 'self' blob:; object-src 'none'; base-uri 'self'; frame-ancestors 'none'" always;
    }

    # Everything else: a real file (favicon.svg) or the SPA fallback.
    location / {
        try_files $uri /index.html;
    }
}
```

As built, `location = /config.json` has no `try_files`. Both `if` blocks contain only `return`, the safe use of `if` in nginx. They declare no `add_header`, so the `405` and the directory `404` carry the location's headers (verified: the `405` has the three security headers and `Cache-Control: no-store`). A missing file is answered by nginx's static handler, which logs the `open() ... failed` line and returns `404`. A directory at the mount point is caught by `if (-d $request_filename)`.

### `frontend/docker/security-headers.conf`

```nginx
add_header X-Content-Type-Options "nosniff" always;
add_header X-Frame-Options "DENY" always;
add_header Referrer-Policy "strict-origin-when-cross-origin" always;
```

The `always` flag makes the headers appear on `404` and `405` responses too (requirements 7.1 to 7.3).

### `frontend/.dockerignore`

```text
node_modules
dist
coverage
.git
.env*.local
public/config.json
*.tsbuildinfo
Dockerfile
.dockerignore
```

`public/config.json.tmp` stays in the context because Vite copies `public/` into `dist/`; the build stage deletes it afterwards.

### Documentation changes

| File | Change |
| --- | --- |
| `frontend/design/design.md` | Project layout: add `docker/security-headers.conf`, mark `docker-entrypoint.sh` as not created. Add a "Container image" section with the response contract below. |
| `frontend/design/tech.md` | Container row: add read-only root and the CSP decision. "Runtime configuration" section: state that the image has no `config.json` and a missing mount returns `404`. Replace "set in TK-19" wording. |
| `frontend/README.md` | Section 5: remove "(works after TK-19)", add the read-only run example, and a pitfall note (a missing host path makes Docker create a directory; the app then shows the configuration error). |
| `docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-tasks/TK-19-dockerfile-nginx.md` | Status `Done`; add one Given/When/Then scenario per acceptance criterion of `requirements.md` (requirement 9.1). |
| `docs/epics-and-stories/EP-1-initialize-project-structure/FT-2-frontend-application-layout.md` | TK-19 row status `Done`. |

## Data Models

The feature has no application data.

**Runtime_Config** (`config.json`, mounted): shape and validation are owned by `frontend/design/tech.md` and the Zod schema from TK-15. This design only guarantees that the file is served byte for byte.

**Response contract** the image must satisfy:

| Request | Status | Cache-Control | Other headers |
| --- | --- | --- | --- |
| `GET /` | 200 | `no-store` | security headers, CSP |
| `GET /some/path` (no such file) | 200, body of `index.html` | `no-store` | security headers, CSP |
| `GET /assets/<hashed file>` | 200 | `public, max-age=31536000, immutable` | security headers |
| `GET /assets/missing.js` | 404 | none | security headers |
| `GET /config.json` with mount | 200, `application/json` | `no-store` | security headers |
| `GET /config.json` without mount, or a directory | 404 | `no-store` | security headers |
| `POST /config.json` | 405 | `no-store` (observed) | security headers |
| compressible type above 256 bytes with `Accept-Encoding: gzip` | as above | as above | `Content-Encoding: gzip` |

## Error Handling

| Situation | Behaviour |
| --- | --- |
| No Config_Mount | Container starts, `/config.json` returns `404`, nginx logs `open() "/usr/share/nginx/html/config.json" failed (2: No such file or directory)` at `error` level. The SPA shows the configuration error with the 404 hint. |
| Bind mount of a missing host path | Docker creates a directory at the mount point. `if (-d $request_filename)` returns `404`. Documented in the README. |
| Invalid JSON in the mount | Served unchanged. The SPA's Zod validation reports it. |
| Missing hashed asset | `404`, not `index.html`, so a stale deployment surfaces as an error instead of HTML parsed as JavaScript. |
| Wrong method on `/config.json` | `405`. |
| Build with a local `public/config.json` | Excluded by `.dockerignore`; the `rm` in the build stage covers a mistake in the ignore file. |
| Read-only root filesystem without a `/tmp` mount | nginx cannot write its pid and temp files and exits. Documented: mount `/tmp` as `tmpfs`. |

## Testing Strategy

Property-based testing does not apply: this feature is container and web-server configuration with fixed outputs, not logic over a large input space. The Correctness Properties section is therefore omitted. Verification uses example-based smoke and integration checks against a running container.

### Verification approach

Each check runs against an image built with `docker build -t hello-fe frontend/`, using `docker run`, `curl` and `docker exec`. Checks that need a mounted file use a temporary `config.json` with `backendUrl` set to `http://example.test:8000`.

| # | Check | How | Requirements |
| --- | --- | --- | --- |
| V1 | Image builds | `docker build` exits 0 | 1.1 |
| V2 | Image has no tooling or config | `docker run --rm --entrypoint sh hello-fe -c 'ls /usr/share/nginx/html; command -v node pnpm'` lists no `config.json`, no `config.json.tmp`, and finds no node or pnpm | 1.6, 5.1, 5.3, 8.3 |
| V3 | Metadata | `docker inspect` shows the `org.opencontainers.image.source` label, `ExposedPorts` `5173/tcp`, `Config.User` `101` | 1.7, 1.8, 6.2 |
| V4 | Local config stays out | Build while `frontend/public/config.json` exists; V2 still passes | 5.2, 5.3, 8.1 |
| V5 | Index and gzip | `curl -si localhost:5173/` shows `200`, `Cache-Control: no-store`, CSP; with `Accept-Encoding: gzip` it shows `Content-Encoding: gzip`; repeat for the JS and CSS assets | 2.1 to 2.4, 4.2, 7.4 |
| V6 | Hashed asset | Take the asset path from `index.html`; `curl -si` shows `200` and the immutable header | 2.3, 4.1 |
| V7 | Deep link and missing asset | `/some/path` returns `200` with a body equal to `/` (`cmp`); `/assets/missing.js` returns `404` | 3.1, 3.2, 4.2 |
| V8 | Mounted config | Run with `-v cfg:/usr/share/nginx/html/config.json:ro`; `curl` returns `200`, `Content-Type: application/json`, `no-store`, body equal to the file (`cmp`) | 4.3, 5.4 |
| V9 | Live update | Rewrite the mounted file in place (`printf > file`), `curl` returns the new body without a restart | 5.5 |
| V10 | Missing config | Run without a mount: `/config.json` returns `404`, body is not `index.html`; `docker logs` shows the `open() ... failed` line | 5.6, 5.8 |
| V11 | Method guard | `curl -X POST` and `-X PUT` on `/config.json` return `405` | 5.7 |
| V12 | Non-root | `docker exec <c> id -u` is not `0` and nginx workers run as that user | 6.1 |
| V13 | Read-only root | `docker run --read-only --tmpfs /tmp ...` starts and V5 passes | 6.3 |
| V14 | Security headers | `curl -si` on a `200` (`/`), a `404` (`/assets/missing.js`) and a `405` (`POST /config.json`) all show the three headers; the `Server` header has no version | 7.1 to 7.3, 7.5 |
| V15 | CSP does not break the app | Open the app in a browser against a mounted real `config.json`; the console shows no CSP violation on load. Done by hand once, because browser automation belongs to Playwright (out of scope) | 7.4 |
| V16 | Ignore file | The build context excludes `node_modules`, `dist`, `coverage`, `.git` and `public/config.json` (check the "transferring context" size in `docker build --progress=plain`) | 8.1, 8.2 |

Not tested: `HEAD /config.json` (DEC-F), because nginx treats `HEAD` like `GET`.

### Traceability and later automation

Checks against the running image can later become Playwright cases under `docs/test/FT-2/test-cases/`. Each such case lists TK-19 in `Related tasks` and gets a row in `playwright/test-cases/` (requirement 9.3). That work is outside this spec.
