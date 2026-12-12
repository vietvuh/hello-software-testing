# TC-CORS-08 An invalid origin is a configuration error

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-31](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-31-cors-configuration.md), scenarios "Invalid origin", "Wildcard origin" |
| Requirement | REQ-APP-24 |
| Type | Negative |
| Priority | High |
| Level | Unit |
| Automated test | `TestFromEnvRejectsInvalidOrigins` in `backend/internal/config/config_test.go` |

- **Preconditions:** none.
- **Test data:** missing scheme or host, trailing slash, path, query, fragment, user info, `*`, wildcard
  host, one bad entry in a list, only separators, unparsable text.
- **Expected result:** an error that names `CORS_ALLOWED_ORIGINS` for every value.
