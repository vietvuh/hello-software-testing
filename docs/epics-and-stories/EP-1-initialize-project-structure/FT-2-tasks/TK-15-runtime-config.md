# TK-15 Load runtime configuration from /config.json

| Field | Value |
| --- | --- |
| Issue | [#36](https://github.com/vietvuh/hello-software-testing/issues/36) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Done |
| Requirements | REQ-APP-12, REQ-NFR-02 |
| Depends on | TK-12, TK-14 |
| Estimate | M |

## Description

- `frontend/public/config.json` with local defaults (DEC-16, DEC-17):
  `backendUrl: http://localhost:8000` and `idp.auth0` placeholders (domain, clientId,
  audience, redirectUri, scope). No secrets.
- `src/config/schema.ts` (Zod schema + `AppConfig` type), `loadConfig.ts`
  (`fetch('/config.json', { cache: 'no-store' })` + validation), `ConfigContext.tsx`
  (`ConfigProvider`, `useConfig()`).
- `main.tsx` loads config **before** rendering; on failure renders a clear error screen
  (no blank page).

## Acceptance criteria

```gherkin
Scenario: Valid config
  Given /config.json is valid
  When the app starts
  Then it requests /config.json once before rendering pages
  And useConfig() returns backendUrl and idp.auth0

Scenario Outline: Bad config
  Given /config.json <problem>
  When the app starts
  Then a "Configuration error" screen explains the problem

  Examples:
    | problem                          |
    | returns 404                      |
    | is not valid JSON                |
    | has no backendUrl                |
    | has backendUrl that is not a URL |
    | has no idp.auth0.clientId        |

Scenario: Replaced at runtime
  Given the production build is served with a different config.json mounted
  When I reload the page
  Then the app uses the new backendUrl without a rebuild
```

Covered by unit tests with MSW (each example row) and a manual check in TK-19.

## Test cases

End-to-end cases ([test design](../../../test/FT-2/test-design.md)):

- [TC-CONFIG-01](../../../test/FT-2/test-cases/TC-CONFIG-01-TK-15-valid-config-at-start-up.md)
- [TC-CONFIG-02](../../../test/FT-2/test-cases/TC-CONFIG-02-TK-15-no-page-before-config.md)
- [TC-CONFIG-03](../../../test/FT-2/test-cases/TC-CONFIG-03-TK-15-config-read-again-on-reload.md)
- [TC-CONFIG-04](../../../test/FT-2/test-cases/TC-CONFIG-04-TK-15-served-default-config.md)
- [TC-CONFIG-05](../../../test/FT-2/test-cases/TC-CONFIG-05-TK-15-config-cannot-be-loaded.md)
- [TC-CONFIG-06](../../../test/FT-2/test-cases/TC-CONFIG-06-TK-15-config-not-json.md)
- [TC-CONFIG-07](../../../test/FT-2/test-cases/TC-CONFIG-07-TK-15-config-invalid-fields.md)
- [TC-CONFIG-08](../../../test/FT-2/test-cases/TC-CONFIG-08-TK-15-error-screen-on-deep-link.md)
- [TC-CONFIG-09](../../../test/FT-2/test-cases/TC-CONFIG-09-TK-15-no-secrets-in-config.md)
- [TC-CONFIG-10](../../../test/FT-2/test-cases/TC-CONFIG-10-TK-15-new-backend-url-is-used.md)
