# TC-CORS-09 A broken .env stops the start-up without quoting it

Run with `go test -race ./...` in `backend/`.

| Field | Value |
| --- | --- |
| Feature | [FT-1](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md) |
| Task / AC | [TK-31](../../../epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-31-cors-configuration.md), scenario "Broken .env file" |
| Requirement | REQ-APP-24 |
| Type | Security |
| Priority | Medium |
| Level | Unit |
| Automated test | `TestLoadRejectsBrokenDotEnvWithoutLeakingIt` in `backend/internal/config/config_test.go` |

- **Preconditions:** the test runs in an empty temporary directory.
- **Test data:** `.env` with a line that is not `KEY=value` and holds a secret.
- **Expected result:** an error that names `.env` and does not contain the secret.
