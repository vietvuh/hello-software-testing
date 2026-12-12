# Design Document

## Overview

The backend becomes an OAuth 2.0 **resource server** for Auth0. A middleware on each private
route takes the bearer token, a validator checks it with the tenant's public keys, and the
handler receives a `User`. Nothing changes for public routes.

```mermaid
sequenceDiagram
    participant C as Client
    participant M as RequireJWT
    participant V as Auth0Validator
    participant A as Auth0 (JWKS)
    participant H as Greeting handler
    C->>M: GET /backend/v0/greeting + Authorization
    alt no token
        M-->>C: 401 ERR_TOKEN_REQUIRED
    else token present
        M->>V: Validate(token)
        opt key not cached or stale
            V->>A: GET /.well-known/jwks.json
            A-->>V: public keys
        end
        alt any check fails
            V-->>M: error
            M-->>C: 401 ERR_ILLEGAL_TOKEN
        else valid
            V-->>M: User{Sub, Name}
            M->>H: request context with User
            H-->>C: 200 {"message": ...}
        end
    end
```

## Go library for OIDC

**Choice: `github.com/lestrrat-go/jwx/v3` v3.5.1** (the candidate in
[tech.md](../../../backend/design/tech.md)).

The backend needs only the verification half of OIDC: read a JWKS and verify a JWT. It does
not run a login flow, so it needs no OIDC client, no `golang.org/x/oauth2` and no discovery
call (FT-9 fixes the JWKS URL and issuer from `AUTH0_DOMAIN`).

| Library | For | Why / why not |
| --- | --- | --- |
| `lestrrat-go/jwx/v3` 3.5.1 | JWT, JWS, JWK | **Chosen.** One module does keys and tokens; each check is a visible line; skew and clock are options, so expiry is testable |
| `lestrrat-go/jwx/v4` 4.7.2 | Same, newer major | JWKS fetching moved to a second module (`github.com/jwx-go/jwkfetch/v4`); more to explain for no gain here |
| `coreos/go-oidc/v3` 3.22.0 | OIDC client and ID token verifier | Good and short, but made for ID tokens; `exp` has no leeway and `nbf` a fixed 5 minutes, so the skew rule (Requirement 3.5) cannot be set |
| `auth0/go-jwt-middleware/v3` 3.4.1 | Auth0's `net/http` middleware | Needs an adapter for Echo and for our error bodies; more dependencies (it includes gRPC); hides the checks students should see |
| `golang-jwt/jwt/v5` + `MicahParks/keyfunc/v3` | JWT plus JWKS | Works; two libraries instead of one |

Three library defaults do not meet the requirements, so the code sets them explicitly
(checked against v3.5.1 with a throwaway test):

| Default | Risk | What the code does |
| --- | --- | --- |
| A token without `exp` is accepted | A token that never expires | `jwt.WithRequiredClaim(jwt.ExpirationKey)` |
| Inferring the algorithm from a key accepts PS256 too | The token chooses the algorithm | Require `RS256` in the header and pass `jwt.WithKey(jwa.RS256(), key)` |
| `jwk.Cache` did not retry promptly after a failed first fetch | 401 for every user after a short outage at start | A small `keyCache` of our own with `jwk.Fetch` |

`jwk.Cache` is the alternative to `keyCache`: less code, but it runs background workers and
needs a forced, rate-limited refresh anyway.

## Public API and private API in code

The **only** difference is the middleware argument on the route.

```go
func registerRoutes(e *echo.Echo, h *handler.Handlers, requireJWT echo.MiddlewareFunc) {
	v0 := e.Group("/backend/v0")

	// Public: no middleware.
	v0.GET("/hello", h.Hello)
	v0.GET("/health", handler.Health)

	// Private: the same registration plus requireJWT.
	v0.GET("/greeting", h.Greeting, requireJWT)
}
```

| | Public | Private |
| --- | --- | --- |
| Route | `v0.GET(path, handler)` | `v0.GET(path, handler, requireJWT)` |
| `Authorization` header | Ignored | Required |
| Handler reads a user | No | `auth.UserFrom(c.Request().Context())` |
| Can answer 401 | No | Yes |
| OpenAPI | no `security` | `security: [bearerAuth: []]` (already there) |

Do **not** write `e.Group("/backend/v0", requireJWT)` or `group.Use(requireJWT)`. Echo adds
catch-all routes to a group that has middleware (`group.go`, `Use`), so an unknown path would
answer `401` instead of `404`.

`internal/handler/greeting.go`:

```go
type greetingResponse struct {
	Message string `json:"message"`
}

// Greeting answers a signed-in user. GET /backend/v0/greeting, private.
// FT-12 changes the message to "Hello <name>".
func (h *Handlers) Greeting(c *echo.Context) error {
	if _, ok := auth.UserFrom(c.Request().Context()); !ok {
		return apierror.Internal() // the route was registered without requireJWT
	}
	return c.JSON(http.StatusOK, greetingResponse{Message: "Hello"})
}
```

The `ok` check fails closed: a route that loses its middleware answers 500, not a greeting.

## How the JWT is checked

A JWT is `header.payload.signature`, each part base64url. Anyone can read and write the first
two; only the signature makes them trustworthy.

| Step | Check | Fails with | Test case |
| --- | --- | --- | --- |
| 1 | `Authorization` present, with something after `Bearer` | `ERR_TOKEN_REQUIRED` | TC-GREET-02, 03 |
| 2 | Scheme is `Bearer` | `ERR_ILLEGAL_TOKEN` | TC-GREET-05 |
| 3 | Three-part compact JWS | `ERR_ILLEGAL_TOKEN` | TC-GREET-06 |
| 4 | Header `alg` is `RS256` and `kid` is set | `ERR_ILLEGAL_TOKEN` | TC-GREET-08 |
| 5 | `kid` is a key of our tenant | `ERR_ILLEGAL_TOKEN` | TC-JWT-06, 07 |
| 6 | Signature verifies with that key | `ERR_ILLEGAL_TOKEN` | TC-GREET-07, 09 |
| 7 | `iss` = `https://<AUTH0_DOMAIN>/` | `ERR_ILLEGAL_TOKEN` | TC-JWT-03 |
| 8 | `aud` contains `AUTH0_AUDIENCE` | `ERR_ILLEGAL_TOKEN` | TC-JWT-04 |
| 9 | `exp` present and not passed; `nbf` reached (60 s skew) | `ERR_ILLEGAL_TOKEN` | TC-JWT-01, 02 |
| 10 | `sub` present | `ERR_ILLEGAL_TOKEN` | TC-JWT-05 |

Example of an accepted token:

```json
{ "alg": "RS256", "typ": "JWT", "kid": "abc123" }
{
  "iss": "https://your-tenant.us.auth0.com/",
  "sub": "auth0|6750a1b2c3d4",
  "aud": ["https://hello-software-testing-api", "https://your-tenant.us.auth0.com/userinfo"],
  "iat": 1797000000,
  "exp": 1797000900,
  "https://hello-software-testing/name": "Test Student"
}
```

An **ID token** from the same login is correctly signed, but its `aud` is the SPA client ID,
so step 8 rejects it.

## Error codes (401)

| `error-code` | `error-message` | Built by |
| --- | --- | --- |
| `ERR_TOKEN_REQUIRED` | `Token is missing` | `apierror.TokenRequired()` |
| `ERR_ILLEGAL_TOKEN` | `Token is illegal` | `apierror.IllegalToken()` |

```json
{ "error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal" }
```

Both constructors exist already. The middleware returns them as errors and the existing
`HTTPErrorHandler` writes the body (rule 2), so there is no new error code. The validator's
reason stays inside the backend. No `WWW-Authenticate` header is sent: the API contract does
not define one.

## Components and interfaces

| File | Change |
| --- | --- |
| `internal/auth/user.go` | New: `User`, `UserFrom` |
| `internal/auth/middleware.go` | New: `Validator` interface, `RequireJWT`, `bearerToken` |
| `internal/auth/validator.go` | New: `Auth0Validator` |
| `internal/auth/keys.go` | New: JWKS cache |
| `internal/auth/doc.go` | Delete; the package comment moves to `user.go` |
| `internal/handler/greeting.go` | New handler |
| `internal/config/config.go` | Require and check the two Auth0 settings |
| `internal/server/server.go` | `New` also takes the `requireJWT` middleware |
| `internal/server/routes.go` | New private route |
| `cmd/backend/main.go` | Build the validator and pass the middleware in |
| `go.mod`, `go.sum` | Add `jwx/v3` |

`server` receives a ready middleware, so it still knows nothing about JWT
([design.md](../../../backend/design/design.md), "Package roles").

### `internal/auth/user.go`

```go
// Package auth verifies Auth0 access tokens and protects private routes.
package auth

import "context"

// User is the signed-in caller. Handlers see this type, never JWT claims.
type User struct {
	Sub  string
	Name string
}

type userKey struct{}

func withUser(ctx context.Context, u User) context.Context {
	return context.WithValue(ctx, userKey{}, u)
}

// UserFrom returns the caller that RequireJWT stored in the request context.
func UserFrom(ctx context.Context) (User, bool) {
	u, ok := ctx.Value(userKey{}).(User)
	return u, ok
}
```

### `internal/auth/middleware.go`

```go
package auth

import (
	"context"
	"strings"

	"github.com/labstack/echo/v5"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
)

// Validator checks a raw token. The middleware knows nothing about the IdP.
type Validator interface {
	Validate(ctx context.Context, token string) (User, error)
}

// RequireJWT rejects a request without a valid bearer token.
func RequireJWT(v Validator) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c *echo.Context) error {
			token, err := bearerToken(c.Request().Header.Get(echo.HeaderAuthorization))
			if err != nil {
				return err
			}
			user, err := v.Validate(c.Request().Context(), token)
			if err != nil {
				return apierror.IllegalToken() // the reason is never sent to the client
			}
			c.SetRequest(c.Request().WithContext(withUser(c.Request().Context(), user)))
			return next(c)
		}
	}
}

// bearerToken takes the token out of "Authorization: Bearer <token>".
func bearerToken(header string) (string, error) {
	scheme, token, _ := strings.Cut(strings.TrimSpace(header), " ")
	switch {
	case scheme == "": // no header, or an empty one
		return "", apierror.TokenRequired()
	case !strings.EqualFold(scheme, "Bearer"):
		return "", apierror.IllegalToken()
	}
	if token = strings.TrimSpace(token); token == "" {
		return "", apierror.TokenRequired()
	}
	return token, nil
}
```

### `internal/auth/validator.go`

```go
package auth

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"time"

	"github.com/lestrrat-go/jwx/v3/jwa"
	"github.com/lestrrat-go/jwx/v3/jws"
	"github.com/lestrrat-go/jwx/v3/jwt"
)

const (
	clockSkew = 60 * time.Second // DEC-29
	nameClaim = "https://hello-software-testing/name"
)

// Auth0Validator verifies access tokens of one Auth0 tenant for one API.
type Auth0Validator struct {
	issuer   string
	audience string
	keys     *keyCache
	now      func() time.Time
}

// NewAuth0Validator makes no network call: keys are fetched on the first token.
func NewAuth0Validator(domain, audience string, logger *slog.Logger) *Auth0Validator {
	issuer := "https://" + domain + "/"
	return &Auth0Validator{
		issuer:   issuer,
		audience: audience,
		keys:     &keyCache{url: issuer + ".well-known/jwks.json", logger: logger},
		now:      time.Now,
	}
}

// Validate implements Validator.
func (v *Auth0Validator) Validate(ctx context.Context, token string) (User, error) {
	// 1. Read the header. Nothing in the token is trusted yet.
	msg, err := jws.Parse([]byte(token), jws.WithCompact())
	if err != nil || len(msg.Signatures()) != 1 {
		return User{}, errors.New("not a compact JWS")
	}
	header := msg.Signatures()[0].ProtectedHeaders()
	alg, _ := header.Algorithm()
	kid, _ := header.KeyID()
	// 2. We decide the algorithm, not the token.
	if alg != jwa.RS256() || kid == "" {
		return User{}, errors.New("token must be RS256 and name a key")
	}
	// 3. Find the tenant's public key.
	key, err := v.keys.key(ctx, kid)
	if err != nil {
		return User{}, err
	}
	// 4. Verify the signature, then the claims.
	claims, err := jwt.Parse([]byte(token),
		jwt.WithKey(jwa.RS256(), key),
		jwt.WithIssuer(v.issuer),
		jwt.WithAudience(v.audience),
		jwt.WithRequiredClaim(jwt.ExpirationKey), // jwx accepts a token without exp otherwise
		jwt.WithRequiredClaim(jwt.SubjectKey),
		jwt.WithAcceptableSkew(clockSkew),
		jwt.WithClock(jwt.ClockFunc(v.now)),
	)
	if err != nil {
		return User{}, fmt.Errorf("invalid token: %w", err)
	}
	// 5. Build the caller.
	sub, _ := claims.Subject()
	var name string
	if err := claims.Get(nameClaim, &name); err != nil || name == "" {
		name = sub
	}
	return User{Sub: sub, Name: name}, nil
}
```

### `internal/auth/keys.go`

```go
package auth

import (
	"context"
	"errors"
	"fmt"
	"log/slog"
	"sync"
	"time"

	"github.com/lestrrat-go/jwx/v3/jwk"
)

const (
	keysMaxAge   = 15 * time.Minute // refetch after this, so a removed key stops working
	fetchPause   = time.Minute      // at most one fetch attempt per pause
	fetchTimeout = 5 * time.Second
)

var errUnknownKey = errors.New("unknown signing key")

// keyCache holds the tenant's public keys (JWKS). It fetches on first use.
type keyCache struct {
	url    string
	logger *slog.Logger

	mu        sync.Mutex
	set       jwk.Set
	fetchedAt time.Time
	triedAt   time.Time
}

func (c *keyCache) key(ctx context.Context, kid string) (jwk.Key, error) {
	c.mu.Lock()
	defer c.mu.Unlock()

	key, found := c.lookup(kid)
	stale := !found || time.Since(c.fetchedAt) > keysMaxAge
	if stale && time.Since(c.triedAt) >= fetchPause {
		if err := c.fetch(ctx); err != nil {
			// Keep the old keys: a short Auth0 outage must not sign everyone out.
			c.logger.WarnContext(ctx, "fetch signing keys failed", "url", c.url, "error", err)
		}
		key, found = c.lookup(kid)
	}
	if !found {
		return nil, errUnknownKey
	}
	return key, nil
}

func (c *keyCache) lookup(kid string) (jwk.Key, bool) {
	if c.set == nil {
		return nil, false
	}
	return c.set.LookupKeyID(kid)
}

func (c *keyCache) fetch(ctx context.Context) error {
	c.triedAt = time.Now()
	// A client that hangs up must not cancel a fetch that other requests wait for.
	ctx, cancel := context.WithTimeout(context.WithoutCancel(ctx), fetchTimeout)
	defer cancel()
	set, err := jwk.Fetch(ctx, c.url)
	if err != nil {
		return fmt.Errorf("fetch %s: %w", c.url, err)
	}
	c.set, c.fetchedAt = set, time.Now()
	return nil
}
```

### Wiring and configuration

```go
// cmd/backend/main.go
validator := auth.NewAuth0Validator(cfg.Auth0Domain, cfg.Auth0Audience, logger)
e := server.New(handler.New(cfg.AppName), auth.RequireJWT(validator), cfg.CORSAllowedOrigins, logger)
```

```go
// internal/config/config.go, called from FromEnv
func checkAuth0(domain, audience string) error {
	switch {
	case domain == "":
		return errors.New("AUTH0_DOMAIN is required")
	case strings.ContainsAny(domain, "/ "):
		return fmt.Errorf("invalid AUTH0_DOMAIN %q: use the host name only, e.g. your-tenant.us.auth0.com", domain)
	case audience == "":
		return errors.New("AUTH0_AUDIENCE is required")
	}
	return nil
}
```

## Data models

| Name | Fields | Lives |
| --- | --- | --- |
| `User` | `Sub`, `Name` | Request context, one request |
| `keyCache` | key set, time fetched, time last tried | Memory, per process |

No database and no session.

## Correctness properties

1. For every `Authorization` value that is not a valid token, the handler does not run.
2. Every 401 body is one of the two above.
3. No request without a token causes a call to Auth0.
4. At most one JWKS fetch attempt per minute, whatever the clients send.
5. Public routes and unknown paths behave the same with or without this change.

## Error handling

| Situation | Result |
| --- | --- |
| Bad or missing Auth0 setting | Start-up error, exit code 1 |
| Auth0 unreachable, keys cached | Tokens of cached keys still accepted; warning logged |
| Auth0 unreachable, no keys | `401 ERR_ILLEGAL_TOKEN`; warning logged; public routes unaffected |
| Wrong `AUTH0_DOMAIN` | Fetch fails as above: check the warning's URL |
| Handler reached without a user | `500 ERR_INTERNAL` |

Limits to know:

- A key Auth0 has just added can be refused for up to one minute after the last fetch. Auth0
  publishes the next key before it signs with it, so this should not show in practice.
- A fetch holds the cache lock, so other token checks wait for it (5 seconds at most).

## Testing strategy

| Test file | Covers |
| --- | --- |
| `auth/middleware_test.go` | Header table (missing, bare, other scheme, lower case) with a stub `Validator` |
| `auth/validator_test.go` | TC-JWT-01 to 07: generated RSA key, `httptest` JWKS; set `keys.url`, `now` and `keys.triedAt` to control time |
| `config/config_test.go` | TC-JWT-08; existing rows now set both Auth0 values |
| `server/server_test.go` | Public and private routes, `POST /greeting` is 404, preflight, TC-JWT-09 |
| `handler/greeting_test.go` | 200 with a user, 500 without |

Existing tests change mechanically: `newTestServer` passes a middleware to `server.New`. The
property test for unknown paths already excludes `/backend/v0/greeting`.

Black-box cases TC-GREET-01 to 13 are TK-57.

## Documents and verification

- Update `backend/design/design.md` (route registration, auth flow), `tech.md` (library row),
  `backend/README.md`, `backend/.env.example` comments; run `make api-check`.
- The root `.env.example` has `AUTH0_AUDIENCE=https://hello-software-testing/api`; TK-25 says
  `https://hello-software-testing-api`. It is outside `backend/`: fix it in the same pull
  request only with the owner's agreement, otherwise raise it separately.
- `make ci` in `backend/`; then `curl` `/greeting` with no token, a junk token and, once
  TK-25 exists, a real one.
