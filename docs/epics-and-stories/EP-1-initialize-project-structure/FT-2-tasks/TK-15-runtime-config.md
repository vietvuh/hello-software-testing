# TK-15 Load runtime configuration from /config.json

| Field | Value |
| --- | --- |
| Issue | [#36](https://github.com/vietvuh/hello-software-testing/issues/36) |
| Feature | [FT-2](../FT-2-frontend-application-layout.md) |
| Status | Draft |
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
