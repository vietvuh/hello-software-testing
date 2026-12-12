# Functional (API) test cases

Black-box HTTP tests of the backend, tag `@api`. Automated in `playwright/tests/api/`.
Columns and rules: [test-cases/README.md](../README.md).

## FT-1 Backend application layout

Test design: [docs/test/FT-1/test-design.md](../../../docs/test/FT-1/test-design.md).
All of these are public: no credentials are needed.

| Test case | Behaviour | Priority | Spec file | Status |
| --- | --- | --- | --- | --- |
| [TC-HEALTH-04](../../../docs/test/FT-1/test-cases/TC-HEALTH-04-TK-5-health-returns-up.md) | Health check returns 200 UP | High | `tests/api/public/health.spec.ts` | Not yet |
| [TC-HEALTH-05](../../../docs/test/FT-1/test-cases/TC-HEALTH-05-TK-5-health-no-credentials.md) | Health check needs no credentials | High | `tests/api/public/health.spec.ts` | Not yet |
| [TC-HEALTH-06](../../../docs/test/FT-1/test-cases/TC-HEALTH-06-TK-5-health-extra-input.md) | Health check ignores extra client input | Low | `tests/api/public/health.spec.ts` | Not yet |
| [TC-ERR-16](../../../docs/test/FT-1/test-cases/TC-ERR-16-TK-4-unknown-path.md) | Unknown path under /backend returns ERR_NOT_FOUND | High | `tests/api/public/not-found.spec.ts` | Not yet |
| [TC-ERR-17](../../../docs/test/FT-1/test-cases/TC-ERR-17-TK-4-unknown-api-version.md) | Unknown API version returns ERR_NOT_FOUND | High | `tests/api/public/not-found.spec.ts` | Not yet |
| [TC-ERR-18](../../../docs/test/FT-1/test-cases/TC-ERR-18-TK-4-near-miss-path.md) | Near misses of a known path return ERR_NOT_FOUND | Medium | `tests/api/public/not-found.spec.ts` | Not yet |
| [TC-ERR-19](../../../docs/test/FT-1/test-cases/TC-ERR-19-TK-4-unsupported-method.md) | Unsupported method on a known path returns 404, not 405 | High | `tests/api/public/not-found.spec.ts` | Not yet |
| [TC-ERR-20](../../../docs/test/FT-1/test-cases/TC-ERR-20-TK-4-head-method.md) | HEAD on a known path returns 404 | Low | `tests/api/public/not-found.spec.ts` | Not yet |
| [TC-ERR-21](../../../docs/test/FT-1/test-cases/TC-ERR-21-TK-4-unsupported-method-unknown-path.md) | Unsupported method on an unknown path returns ERR_NOT_FOUND | Medium | `tests/api/public/not-found.spec.ts` | Not yet |
| [TC-ERR-22](../../../docs/test/FT-1/test-cases/TC-ERR-22-TK-4-outside-backend.md) | Paths outside /backend do not use the shared body | Medium | `tests/api/public/not-found.spec.ts` | Not yet |
| [TC-ERR-23](../../../docs/test/FT-1/test-cases/TC-ERR-23-TK-4-token-on-unknown-path.md) | A token does not change the not-found answer | Medium | `tests/api/public/not-found.spec.ts` | Not yet |
| [TC-ERR-24](../../../docs/test/FT-1/test-cases/TC-ERR-24-TK-4-options-known-path.md) | OPTIONS on a known path returns 204 | Medium | `tests/api/public/not-found.spec.ts` | Not yet |
