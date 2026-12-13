# Test design: FT-13 Silent login with an existing Auth0 session

| Field | Value |
| --- | --- |
| Feature | [FT-13](../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md) |
| Tasks under test | [TK-60](../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-tasks/TK-60-silent-login.md) silent login |
| Requirements | REQ-APP-23, REQ-NFR-01 |
| Level | End-to-end (through the browser), tag `@e2e` |
| Test cases | [test-cases/](test-cases/) |

## Table of contents

- [Scope](#scope)
- [Test basis](#test-basis)
- [Test environment](#test-environment)
- [Techniques](#techniques)
  - [Decision table](#decision-table)
  - [State transitions](#state-transitions)
  - [Silent answers](#silent-answers)
- [Effect on earlier cases](#effect-on-earlier-cases)
- [Coverage](#coverage)
- [Not covered](#not-covered)
- [Open questions](#open-questions)

## Scope

In (TK-60): a fresh load of `/` or `/#/login` by someone who logged in before; the loading
state; the full-page fallback; what a visitor sees when there is no session.

Out of scope:

- Login and logout themselves: [FT-8](../FT-8/test-design.md).
- The greeting "Hello <name>" ([FT-12](../../epics-and-stories/EP-2-landing-page/FT-12-signed-in-landing-page.md)).
  Until it exists, **signed in** means the top bar shows **Logout**.
- The Profile guard waiting for the attempt ([FT-10](../../epics-and-stories/EP-5-profile-page/FT-10-profile-access-guard.md)).

## Test basis

- [FT-13](../../epics-and-stories/EP-4-authentication-and-authorization/FT-13-silent-login.md)
  and TK-60 Acceptance Criteria.
- [product.md](../../../.kiro/steering/product.md) and
  [design.md](../../../.kiro/steering/design.md): silent login.
- [DEC-08, DEC-34, OQ-13](../../requirements/decisions.md).

## Test environment

The frontend runs on `http://localhost:5173`.

**Public cases (TC-SILENT-01 to 09)** need no tenant and no credentials.

- `/config.json` and `/hello` are stubbed as in [FT-8](../FT-8/test-design.md#public-cases).
- A returning user is arranged by setting the SDK hint cookie on the app origin.
- The Auth0 stub tells two kinds of `/authorize` request apart: the **hidden** one
  (`response_mode=web_message`, in an iframe) is answered with a `postMessage` to the app; the
  **full-page** one by sending the browser back to the app.

**Secured cases (TC-SILENT-10 to 14)** use the real tenant, as in
[FT-8](../FT-8/test-design.md#secured-cases), with no trace, video or screenshot. The
application needs `http://localhost:5173` as **Allowed Web Origin** (TK-26), and the test user
must have given consent once.

## Techniques

### Decision table

| Hint cookie | Hidden check | Full-page check | Result | Case |
| --- | --- | --- | --- | --- |
| no | not made | not made | visitor | TC-SILENT-01, 13 |
| yes | code | not made | signed in | TC-SILENT-02, 03, 10, 11 |
| yes | `login_required` | code (cookie blocked) | signed in | TC-SILENT-08 |
| yes | `login_required` | `login_required` (no session) | visitor, hint removed | TC-SILENT-04, 09, 12 |
| yes | `consent_required`, `interaction_required` | not made | visitor, hint kept | TC-SILENT-05 |
| yes | no answer | not made | visitor after 10 s | TC-SILENT-07 |

### State transitions

```text
 load ──no hint──▶ VISITOR
   │
   └─hint──▶ CHECKING ──code──▶ SIGNED IN ──(on /#/login)──▶ "/"
                │
                ├─login_required──▶ FULL-PAGE CHECK ──code──▶ SIGNED IN
                │                          └──error──▶ VISITOR
                └─other error, or 10 s──▶ VISITOR
```

`CHECKING` is covered by TC-SILENT-06.

### Silent answers

| Risk | Check | Case |
| --- | --- | --- |
| Signed in again after logout | no request, no hint | TC-SILENT-13 |
| Redirect loop | full-page check once | TC-SILENT-09 |
| Lost visitor when Auth0 is down | no full-page redirect on timeout | TC-SILENT-07 |
| Tokens moved to storage to survive a reload | storage is empty | TC-SILENT-14 |

## Effect on earlier cases

FT-8 cases run without a hint cookie, or log out first, so none changes. The FT-8 open
question about `/#/login` for a signed-in user is answered: the app goes to `/`.

## Coverage

| Source | Acceptance criterion | Test cases |
| --- | --- | --- |
| FT-13, TK-60 | "Landing page restores the session" | TC-SILENT-02, 10, 11 |
| FT-13, TK-60 | "Login page restores the session" | TC-SILENT-03, 11 |
| FT-13, TK-60 | "Auth0 session expired" | TC-SILENT-04, 09, 12 |
| FT-13, TK-60 | "Never logged in" | TC-SILENT-01 |
| FT-13, TK-60 | "After logout" | TC-SILENT-13 |
| FT-13, TK-60 | "Tokens stay in memory" | TC-SILENT-14 |
| TK-60 | "Silent login needs the user" | TC-SILENT-05 |
| TK-60 | "Loading while the attempt runs" | TC-SILENT-06 |
| TK-60 | "Auth0 does not answer" | TC-SILENT-07 |
| TK-60 | "Third-party cookies are blocked" | TC-SILENT-08 |

## Not covered

| Item | Why |
| --- | --- |
| The hint cookie expiring after a day | Needs a clock or a setting the app does not have; see OQ-26 |
| A real browser that blocks the Auth0 cookie, in Chromium | A trial with the blocking flag still passed the hidden check, so TC-SILENT-08 stubs the answer. TK-61 also runs the secured cases in Firefox and WebKit |

## Open questions

| Question | Effect on the cases |
| --- | --- |
| [OQ-13](../../requirements/decisions.md): which mitigation for blocked cookies? Read here as: full-page fallback now. | TC-SILENT-08 depends on it. |
| The 10 s limit is proposed (DEC-34). | TC-SILENT-07 |
| [OQ-26](../../requirements/decisions.md): how long should the hint cookie live? | Not tested. |
