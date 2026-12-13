# Requirements Document

## Introduction

A visitor on the landing page signs in through Auth0 (Authorization Code flow with PKCE),
comes back signed in, and can log out. This spec covers TK-58 (`frontend/`). The end-to-end
tests are TK-59 and are not part of it.

This spec was written after TK-58 was implemented, and records what was built.

Sources: [FT-8](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-8-frontend-login-with-auth0.md),
[TK-58](../../../docs/epics-and-stories/EP-4-authentication-and-authorization/FT-8-tasks/TK-58-frontend-login-with-auth0.md),
the [FT-8 test design](../../../docs/test/FT-8/test-design.md),
[product.md](../../steering/product.md), DEC-02, DEC-32, DEC-33, OQ-10, OQ-25 and
[frontend/design/](../../../frontend/design/).

## Requirement analysis

| Source requirement | What TK-58 must do | State before |
| --- | --- | --- |
| REQ-APP-15: login page starts Authorization Code | **Login** button on `/#/login` | Heading only |
| REQ-APP-19: logout returns to the visitor view | **Logout** in the top bar | None |
| REQ-NFR-01: tokens in memory only | Configure the SDK so nothing is stored | No SDK installed |

Points the sources do not answer:

| Point | Reading used | Recorded as |
| --- | --- | --- |
| Where Logout is before FT-12 | It replaces Login in the top bar | DEC-32 (proposed) |
| Text of a failed login | One message, no details | DEC-33 (proposed) |
| Logout endpoint: `/oidc/logout` or the SDK's `/v2/logout` | SDK default | OQ-25 (open) |
| `/#/login` for a signed-in user | Heading only, no button | Test design open question |

## Requirements

### Requirement 1: Start the login

**User Story:** As a visitor, I want to sign in from the landing page, so that the app knows
who I am.

#### Acceptance Criteria

1. THE top bar **Login** link SHALL open `/#/login`.
2. THE login page SHALL show a **Login** button.
3. WHEN it is clicked, THE browser SHALL go to Auth0 `/authorize` with `response_type=code`,
   a new `state` and `nonce`, an S256 `code_challenge`, and the audience, scope and redirect
   URI of `config.json`.

### Requirement 2: Come back signed in

#### Acceptance Criteria

1. WHEN the login succeeds, THE app SHALL be on `/` with no `code` or `state` in the address.
2. WHILE signed in, THE top bar SHALL show **Logout** and no **Login**.
3. WHILE the SDK is loading, THE top bar SHALL show neither, and the login page SHALL show a
   loading indicator.

### Requirement 3: Failed login

#### Acceptance Criteria

1. IF the user cancels, Auth0 returns an error, the `state` does not match or the code
   exchange is refused, THEN THE app SHALL show on `/#/login` exactly "Login did not complete.
   Please try again."
2. THE page SHALL show no error code or description.
3. THE callback parameters SHALL be removed from the address.
4. IF the `state` was not created by the app, THEN no token SHALL be requested.

### Requirement 4: Tokens and logout

#### Acceptance Criteria

1. THE app SHALL store no token in `localStorage`, `sessionStorage`, IndexedDB or a readable
   cookie.
2. WHEN **Logout** is clicked, THE app SHALL end the Auth0 session and return to the visitor
   view of `/`.

### Requirement 5: Frontend quality

#### Acceptance Criteria

1. Component tests SHALL cover the button, the errors, the top bar states and the provider
   settings.
2. Lint, format check, type check, unit tests with coverage and build SHALL pass.
3. `frontend/design/` SHALL match the behaviour.
4. The existing public E2E tests SHALL still pass.
