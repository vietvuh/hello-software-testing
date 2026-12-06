# Backend: product

What the backend does as a service. Exact request and response contracts live in the
OpenAPI spec ([../api/](../api/)) and [.kiro/steering/product.md](../../.kiro/steering/product.md).

## Role in the system

The backend is one **microservice** in a small system:

```text
React SPA (frontend)  --HTTP/JSON, Bearer JWT-->  backend  --HTTPS (JWKS, cached)-->  Auth0
Playwright / k6 tests --HTTP/JSON------------->/
```

It is a **stateless REST API**: no database, no session, no user store. Every request is
handled on its own, so instances can be scaled out or replaced freely.

## Responsibilities

| The backend does | The backend does not |
| --- | --- |
| Serve a public welcome message (`/hello`) with the app name from configuration | Store users or passwords (Auth0 holds the user pool) |
| Greet a signed-in user by name (`/greeting`) | Issue, exchange or refresh tokens (Auth0 does) |
| **Verify** Auth0 access tokens on private endpoints: signature (JWKS), issuer, audience, expiry | Render pages (the frontend does) |
| Report its health (`/health`) for Docker, Compose and (future) Kubernetes probes | Call other internal services |
| Return one consistent JSON error format and a 404 for anything unknown under `/backend/*` | Serve paths outside `/backend/*` |

## Consumers

- **Frontend SPA**: calls `/hello` for visitors and `/greeting` with the user's access token.
- **Automated tests**: Playwright API tests and k6 load tests call the API directly.
- **Platform**: Docker / Compose health checks call `/health`.

## Dependencies

- **Auth0**: the backend downloads the tenant's public keys from
  `https://<AUTH0_DOMAIN>/.well-known/jwks.json` and caches them. It never calls Auth0 per
  request beyond refreshing keys.

## Service contract principles

- **Contract first**: `api/openapi.yaml` is the agreed contract; tests assert it exactly.
- **Versioned path**: all routes under `/backend/v0`. A breaking change gets a new version.
- **Exact error format**: `{"error-code": "...", "error-message": "..."}` for every error.
- **Twelve-factor**: configuration from environment variables, logs to stdout as JSON,
  fast start-up, graceful shutdown on SIGTERM.

## Quality targets

| Attribute | Target | Source |
| --- | --- | --- |
| Latency | p95 < 500 ms for `/hello` and `/greeting` under the k6 load profile | REQ-NFR-03 (proposed) |
| Errors | < 1% failed requests under load | REQ-NFR-03 (proposed) |
| Security | Only valid Auth0 tokens for our audience reach private handlers; no secrets in the image or repo | REQ-APP-21, REQ-NFR-02 |
| Image | Small, non-root, distroless | TK-7 |

## Observability

- Structured JSON logs with `log/slog`, one line per request with method, path, status,
  latency and request ID. Tokens are never logged.
- Request ID header passed through and returned.
- Metrics and tracing are future work.

## Deployment

- Packaged as a container image: `ghcr.io/vietvuh/hello-software-testing/be` (tags: commit
  SHA and `latest`).
- Now: runs locally with Docker Compose (EP-3).
- Future: Kubernetes manifests in `backend/deploy/k8s/` (DEC-13, out of scope now).
