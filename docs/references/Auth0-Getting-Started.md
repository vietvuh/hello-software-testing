# Auth0 Getting Started — Free Plan, First User Store, First Application

> Audience: developers building a demo or proof of concept with Auth0.
> Placeholders used throughout: `{DOMAIN}` = your tenant domain (e.g. `dev-abc123.us.auth0.com`), `{CLIENT_ID}`, `{CLIENT_SECRET}`, `{AUDIENCE}` = your API identifier (e.g. `https://demo-api`).

---

## 1. Introduction

### 1.1 What is Auth0?

Auth0 (by Okta) is a hosted Customer Identity and Access Management (CIAM) platform. It implements the standard identity protocols (**OAuth 2.0**, **OpenID Connect**, **SAML**) so your applications don't have to manage passwords, sessions, MFA, or social logins themselves.

Core concepts:

| Concept | Description | Cognito equivalent |
|---|---|---|
| **Tenant** | Your isolated Auth0 environment, with its own domain `{DOMAIN}` | Account / region |
| **Connection** | A source of users: a database, a social provider (GitHub, Google), or an enterprise IdP | User Pool / Identity Provider |
| **Application** | A client that requests tokens (SPA, web app, native app, M2M) | App client |
| **API** | A resource server that accepts access tokens, identified by an *audience* | Resource server |
| **Universal Login** | Auth0's hosted login page | Hosted UI |
| **Actions** | Serverless hooks in the login and other flows (Node.js) | Lambda triggers |

### 1.2 The Free plan

The Free plan costs **$0/month**, and you don't need a credit card to sign up.

| Feature | Free plan |
|---|---|
| Monthly Active Users (MAU) | **Up to 25,000** (counts users active in the month, not stored accounts) |
| Social connections (GitHub, Google, …) | Unlimited |
| Passwordless | Included |
| Organizations | 5 |
| Enterprise connections | 1 (Okta connections unlimited) |
| Machine-to-machine (M2M) tokens | 1,000 / month |
| Actions + Forms | 5 |
| Custom domain | 1 (requires credit-card verification) |
| Tenants | 1 |
| Admins | 3 |
| Log retention | 1 day |
| Brute-force protection, suspicious-IP throttling | Included |
| Support | Community only |

**Not included in Free:** custom database connections, account linking, role management, Pro/Enterprise MFA factors, breached-password detection, Bot Detection, long-lived sessions, log streaming, SLA.

> If you exceed 25,000 MAU, tenant admins receive warning emails and users stay logged in. Plan to upgrade before relying on this in production.

---

## 2. Setting Up the First User Store ("User Pool")

Auth0 has no "User Pool" object. Users live in **connections**. Every new tenant comes with a database connection named `Username-Password-Authentication`. You can use that one, or create your own as shown below.

### 2.1 Create the tenant

1. Sign up at <https://auth0.com/signup>.
2. Choose a **region** (US, EU, AU, JP). This can't be changed later.
3. Note your tenant domain, e.g. `dev-abc123.us.auth0.com`.

### 2.2 Create a database connection

1. Go to **Authentication → Database → + Create DB Connection**.
2. Name: `demo-users`.
3. Options:
   - **Requires Username**: optional (email is the identifier by default).
   - **Disable Sign Ups**: turn this on if only admins should create users.
4. Click **Create**, then review the **Password Policy** tab (e.g. *Good* or *Excellent*).

### 2.3 Add a social connection (optional, e.g. GitHub)

1. On GitHub, go to **Settings → Developer settings → OAuth Apps → New OAuth App**.
   - Authorization callback URL: `https://{DOMAIN}/login/callback`
2. In Auth0, go to **Authentication → Social → Create Connection → GitHub**.
   - Paste the GitHub Client ID and Secret.
   - Scopes: `read:user`, `user:email`.

> Without account linking (not on Free), the same person logging in through GitHub and through the database gets **two separate profiles**.

### 2.4 Create test users

**Using the dashboard:** go to **User Management → Users → + Create User** and choose the `demo-users` connection.

**Using the Management API**, with a token from a M2M app authorized for `https://{DOMAIN}/api/v2/`:

```bash
curl -X POST "https://{DOMAIN}/api/v2/users" \
  -H "Authorization: Bearer {MGMT_API_TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
        "connection": "demo-users",
        "email": "alice@example.com",
        "password": "S3cure-Passw0rd!",
        "email_verified": true,
        "user_metadata": { "department": "R&D" }
      }'
```

---

## 3. Setting Up the First Application

### 3.1 Register the API (resource server)

You need an API registered in Auth0 to get **JWT access tokens** that your backend can validate.

1. Go to **Applications → APIs → + Create API**.
   - Name: `Demo API`
   - Identifier (the audience): `https://demo-api` (any URI; it doesn't need to resolve)
   - Signing algorithm: **RS256**
2. On the **Settings** tab:
   - Enable **Allow Offline Access**. This is required for refresh tokens.
   - Set **Token Expiration** (default 86400 s; e.g. 3600 s for a demo).
3. On the **Permissions** tab, add scopes, e.g. `read:orders` and `write:orders`.

> **Important:** if you don't send `audience` in the authorize or token request, Auth0 returns an **opaque** access token. That token is only valid for `/userinfo` and can't be validated by your API.

### 3.2 Create the application (client)

1. Go to **Applications → Applications → + Create Application**.
2. Pick a type:
   - **Regular Web Application**: server-side apps (Quarkus, Spring, Express). Has a client secret.
   - **Single Page Application**: browser apps. No secret; uses PKCE.
   - **Machine to Machine**: service-to-service, client credentials only.
3. On the **Settings** tab:
   - **Allowed Callback URLs**: `http://localhost:8080/callback`
   - **Allowed Logout URLs**: `http://localhost:8080/`
   - **Allowed Web Origins**: `http://localhost:8080` (for SPAs)
4. In **Settings → Refresh Token Rotation**, enable **Rotation** (recommended). With rotation, every refresh returns a new refresh token and the old one becomes invalid.
5. Under **Advanced Settings → Grant Types**, check what you need: `Authorization Code`, `Refresh Token`, and optionally `Client Credentials` or `Password`.
6. On the **Connections** tab, enable `demo-users` (and GitHub, if you set it up).

### 3.3 Useful endpoints

| Purpose | Endpoint |
|---|---|
| OIDC discovery | `https://{DOMAIN}/.well-known/openid-configuration` |
| JWKS (public keys) | `https://{DOMAIN}/.well-known/jwks.json` |
| Authorize | `https://{DOMAIN}/authorize` |
| Token | `https://{DOMAIN}/oauth/token` |
| UserInfo | `https://{DOMAIN}/userinfo` |
| Logout (OIDC) | `https://{DOMAIN}/oidc/logout` |
| Revoke refresh token | `https://{DOMAIN}/oauth/revoke` |

---

## 4. Using the API to Get Access and Refresh Tokens

All token calls are `POST https://{DOMAIN}/oauth/token`. The examples use `application/x-www-form-urlencoded`; JSON is also accepted.

### 4.1 Client Credentials (machine-to-machine)

This is for backend services, with no user involved. On the API's **Machine to Machine Applications** tab, authorize the M2M app for the API.

```bash
curl -X POST "https://{DOMAIN}/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d grant_type=client_credentials \
  -d client_id={CLIENT_ID} \
  -d client_secret={CLIENT_SECRET} \
  -d audience={AUDIENCE}
```

Response:

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "scope": "read:orders",
  "expires_in": 3600,
  "token_type": "Bearer"
}
```

> This flow never returns a refresh token; request a new access token instead. Cache the token: the Free plan allows 1,000 M2M tokens per month.

### 4.2 Resource Owner Password (testing only)

This exchanges a username and password directly for tokens. **Don't use it in production**: it skips Universal Login, MFA, and social logins. It's handy for scripted tests.

Before using it:
- Enable the **Password** grant type on the application.
- Either set **Tenant Settings → API Authorization Settings → Default Directory** to `demo-users`, or use the `password-realm` grant shown below.

```bash
curl -X POST "https://{DOMAIN}/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d grant_type=http://auth0.com/oauth/grant-type/password-realm \
  -d realm=demo-users \
  -d client_id={CLIENT_ID} \
  -d client_secret={CLIENT_SECRET} \
  -d username=alice@example.com \
  -d password='S3cure-Passw0rd!' \
  -d audience={AUDIENCE} \
  -d "scope=openid profile email offline_access read:orders"
```

Response:

```json
{
  "access_token": "eyJhbGciOiJSUzI1NiIs...",
  "id_token": "eyJhbGciOiJSUzI1NiIs...",
  "refresh_token": "v1.MRrT...",
  "scope": "openid profile email offline_access read:orders",
  "expires_in": 3600,
  "token_type": "Bearer"
}
```

### 4.3 Refresh Token grant

You get a refresh token only when **all three** of these are true:
1. The request includes the `offline_access` scope.
2. The API has **Allow Offline Access** enabled.
3. The application has the **Refresh Token** grant type enabled.

```bash
curl -X POST "https://{DOMAIN}/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d grant_type=refresh_token \
  -d client_id={CLIENT_ID} \
  -d client_secret={CLIENT_SECRET} \
  -d refresh_token={REFRESH_TOKEN}
```

> With **rotation** enabled, store the new `refresh_token` from each response. If an old one is reused, Auth0 treats it as a possible token theft and invalidates the whole token family.

### 4.4 Revoke a refresh token

```bash
curl -X POST "https://{DOMAIN}/oauth/revoke" \
  -H "Content-Type: application/json" \
  -d '{ "client_id": "{CLIENT_ID}", "client_secret": "{CLIENT_SECRET}", "token": "{REFRESH_TOKEN}" }'
```

---

## 5. Authorization Code Flow over OIDC (with PKCE)

This is the recommended flow for any app with a user. Use **PKCE** for all client types, including confidential web apps.

### 5.1 Sequence

```mermaid
sequenceDiagram
    autonumber
    participant U as User (Browser)
    participant App as Application
    participant A as Auth0 (/authorize, /oauth/token)
    participant API as Demo API

    U->>App: Click "Login"
    App->>App: Generate state, nonce, code_verifier, code_challenge
    App->>U: 302 redirect to /authorize
    U->>A: GET /authorize?response_type=code&...
    A->>U: Universal Login page
    U->>A: Credentials / GitHub login
    A->>U: 302 redirect_uri?code=...&state=...
    U->>App: GET /callback?code=...&state=...
    App->>App: Verify state
    App->>A: POST /oauth/token (code + code_verifier)
    A->>App: id_token, access_token, refresh_token
    App->>App: Validate id_token (signature, iss, aud, exp, nonce)
    App->>API: GET /orders  (Authorization: Bearer access_token)
    API->>API: Validate JWT via JWKS (iss, aud, exp, scope)
    API->>App: 200 OK
```

### 5.2 Step 1: Generate the PKCE values

```bash
# code_verifier: 43–128 chars, URL-safe
CODE_VERIFIER=$(openssl rand -base64 64 | tr -d '\n=+/' | cut -c1-64)

# code_challenge = BASE64URL(SHA256(code_verifier))
CODE_CHALLENGE=$(printf '%s' "$CODE_VERIFIER" \
  | openssl dgst -sha256 -binary | openssl base64 | tr '+/' '-_' | tr -d '=\n')

STATE=$(openssl rand -hex 16)
NONCE=$(openssl rand -hex 16)
```

### 5.3 Step 2: Redirect the user to `/authorize`

```
https://{DOMAIN}/authorize?
  response_type=code
  &client_id={CLIENT_ID}
  &redirect_uri=http://localhost:8080/callback
  &scope=openid%20profile%20email%20offline_access%20read:orders
  &audience=https://demo-api
  &state={STATE}
  &nonce={NONCE}
  &code_challenge={CODE_CHALLENGE}
  &code_challenge_method=S256
```

Optional parameters:
- `connection=github`: skip the login page and go straight to GitHub.
- `prompt=login`: force re-authentication.
- `screen_hint=signup`: open the sign-up tab.

After the user logs in, Auth0 redirects to:

```
http://localhost:8080/callback?code=AUTH_CODE&state={STATE}
```

Check that `state` matches the value you generated before going further.

### 5.4 Step 3: Exchange the code for tokens

```bash
curl -X POST "https://{DOMAIN}/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d grant_type=authorization_code \
  -d client_id={CLIENT_ID} \
  -d client_secret={CLIENT_SECRET} \
  -d code={AUTH_CODE} \
  -d code_verifier=$CODE_VERIFIER \
  -d redirect_uri=http://localhost:8080/callback
```

> For a SPA or native app, leave out `client_secret`; PKCE protects the exchange.

Response:

```json
{
  "access_token": "eyJ...",
  "id_token": "eyJ...",
  "refresh_token": "v1.M...",
  "scope": "openid profile email offline_access read:orders",
  "expires_in": 3600,
  "token_type": "Bearer"
}
```

### 5.5 Step 4: Validate the tokens

**ID token** (checked by the client):

| Claim | Check |
|---|---|
| signature | RS256, key from JWKS (`kid`) |
| `iss` | `https://{DOMAIN}/` (note the trailing slash) |
| `aud` | `{CLIENT_ID}` |
| `exp` / `iat` | Not expired |
| `nonce` | Equals the nonce sent in step 2 |

**Access token** (checked by the API):

| Claim | Check |
|---|---|
| signature | RS256 via JWKS |
| `iss` | `https://{DOMAIN}/` |
| `aud` | Contains `https://demo-api` |
| `exp` | Not expired |
| `scope` / `permissions` | Contains the required scope |

Example access token payload:

```json
{
  "iss": "https://dev-abc123.us.auth0.com/",
  "sub": "auth0|6750a1b2c3d4e5f6a7b8c9d0",
  "aud": ["https://demo-api", "https://dev-abc123.us.auth0.com/userinfo"],
  "iat": 1765000000,
  "exp": 1765003600,
  "scope": "openid profile email offline_access read:orders",
  "azp": "{CLIENT_ID}"
}
```

### 5.6 Step 5: Call UserInfo (optional)

```bash
curl "https://{DOMAIN}/userinfo" -H "Authorization: Bearer {ACCESS_TOKEN}"
```

### 5.7 Step 6: Log out

```
https://{DOMAIN}/oidc/logout?
  id_token_hint={ID_TOKEN}
  &post_logout_redirect_uri=http://localhost:8080/
```

`post_logout_redirect_uri` must be listed in **Allowed Logout URLs**. To also end the refresh-token session, revoke the refresh token (section 4.4).

---

## 6. Go + Echo Examples

The examples have two parts:

- **Web app** (`:8080`): logs users in with the Authorization Code flow + PKCE, keeps tokens in a server-side session, and refreshes them automatically.
- **API** (`:8081`): validates JWT access tokens from Auth0 and enforces scopes.

### 6.1 Dependencies

```bash
go get github.com/labstack/echo/v4 \
       github.com/labstack/echo-contrib/session \
       github.com/gorilla/sessions \
       github.com/coreos/go-oidc/v3/oidc \
       golang.org/x/oauth2 \
       github.com/auth0/go-jwt-middleware/v2
```

> PKCE helpers (`oauth2.GenerateVerifier`, `S256ChallengeOption`, `VerifierOption`) need `golang.org/x/oauth2` **v0.13.0 or later**.

Environment variables:

```bash
export AUTH0_DOMAIN=dev-abc123.us.auth0.com
export AUTH0_CLIENT_ID=...
export AUTH0_CLIENT_SECRET=...
export AUTH0_CALLBACK_URL=http://localhost:8080/callback
export AUTH0_AUDIENCE=https://demo-api
export SESSION_SECRET=$(openssl rand -hex 32)
```

### 6.2 Web app: Authorization Code flow + PKCE (`webapp/main.go`)

```go
package main

import (
	"context"
	"crypto/rand"
	"encoding/base64"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"os"
	"time"

	"github.com/coreos/go-oidc/v3/oidc"
	"github.com/gorilla/sessions"
	"github.com/labstack/echo-contrib/session"
	"github.com/labstack/echo/v4"
	"golang.org/x/oauth2"
)

const sessionName = "auth"

var (
	domain   = os.Getenv("AUTH0_DOMAIN")
	audience = os.Getenv("AUTH0_AUDIENCE")

	errNotLoggedIn = errors.New("not logged in")
)

type authenticator struct {
	verifier *oidc.IDTokenVerifier
	config   oauth2.Config
}

func newAuthenticator(ctx context.Context) (*authenticator, error) {
	// Discovers endpoints from https://{DOMAIN}/.well-known/openid-configuration
	provider, err := oidc.NewProvider(ctx, "https://"+domain+"/")
	if err != nil {
		return nil, fmt.Errorf("oidc discovery: %w", err)
	}
	cfg := oauth2.Config{
		ClientID:     os.Getenv("AUTH0_CLIENT_ID"),
		ClientSecret: os.Getenv("AUTH0_CLIENT_SECRET"),
		RedirectURL:  os.Getenv("AUTH0_CALLBACK_URL"),
		Endpoint:     provider.Endpoint(),
		Scopes: []string{
			oidc.ScopeOpenID, "profile", "email",
			oidc.ScopeOfflineAccess, // => refresh token
			"read:orders",
		},
	}
	return &authenticator{
		verifier: provider.Verifier(&oidc.Config{ClientID: cfg.ClientID}),
		config:   cfg,
	}, nil
}

func randomString() string {
	b := make([]byte, 32)
	_, _ = rand.Read(b)
	return base64.RawURLEncoding.EncodeToString(b)
}

func main() {
	auth, err := newAuthenticator(context.Background())
	if err != nil {
		log.Fatal(err)
	}

	// Filesystem store keeps tokens server-side; only the session ID goes in the cookie.
	// (id_token + access_token + refresh_token usually exceed the 4 KB cookie limit.)
	store := sessions.NewFilesystemStore("", []byte(os.Getenv("SESSION_SECRET")))
	store.MaxLength(0)
	store.Options = &sessions.Options{
		Path:     "/",
		MaxAge:   86400,
		HttpOnly: true,
		SameSite: http.SameSiteLaxMode, // Lax lets the cookie survive the redirect back from Auth0
		// Secure: true,                // enable behind HTTPS
	}

	e := echo.New()
	e.Use(session.Middleware(store))

	e.GET("/", func(c echo.Context) error {
		return c.HTML(http.StatusOK, `<a href="/login">Login</a> | <a href="/login?connection=github">Login with GitHub</a>`)
	})

	e.GET("/login", auth.login)
	e.GET("/callback", auth.callback)
	e.GET("/profile", auth.profile)
	e.GET("/orders", auth.orders)
	e.GET("/logout", auth.logout)

	e.Logger.Fatal(e.Start(":8080"))
}

// GET /login — step 1: redirect to Auth0 /authorize
func (a *authenticator) login(c echo.Context) error {
	sess, _ := session.Get(sessionName, c)

	state, nonce := randomString(), randomString()
	verifier := oauth2.GenerateVerifier()

	sess.Values["state"] = state
	sess.Values["nonce"] = nonce
	sess.Values["verifier"] = verifier
	if err := sess.Save(c.Request(), c.Response()); err != nil {
		return err
	}

	opts := []oauth2.AuthCodeOption{
		oauth2.S256ChallengeOption(verifier), // code_challenge + code_challenge_method=S256
		oidc.Nonce(nonce),
		oauth2.SetAuthURLParam("audience", audience), // JWT access token for the API
	}
	if conn := c.QueryParam("connection"); conn != "" {
		opts = append(opts, oauth2.SetAuthURLParam("connection", conn)) // e.g. github
	}
	return c.Redirect(http.StatusFound, a.config.AuthCodeURL(state, opts...))
}

// GET /callback — step 2: verify state, exchange code, validate ID token
func (a *authenticator) callback(c echo.Context) error {
	ctx := c.Request().Context()
	sess, _ := session.Get(sessionName, c)

	if e := c.QueryParam("error"); e != "" {
		return echo.NewHTTPError(http.StatusUnauthorized, e+": "+c.QueryParam("error_description"))
	}
	if c.QueryParam("state") != sess.Values["state"] {
		return echo.NewHTTPError(http.StatusBadRequest, "invalid state")
	}

	verifier, _ := sess.Values["verifier"].(string)
	token, err := a.config.Exchange(ctx, c.QueryParam("code"), oauth2.VerifierOption(verifier))
	if err != nil {
		return echo.NewHTTPError(http.StatusUnauthorized, "code exchange failed: "+err.Error())
	}

	rawIDToken, ok := token.Extra("id_token").(string)
	if !ok {
		return echo.NewHTTPError(http.StatusUnauthorized, "no id_token in response")
	}
	// Checks signature (JWKS), iss, aud=client_id, exp
	idToken, err := a.verifier.Verify(ctx, rawIDToken)
	if err != nil {
		return echo.NewHTTPError(http.StatusUnauthorized, "invalid id_token: "+err.Error())
	}
	if idToken.Nonce != sess.Values["nonce"] {
		return echo.NewHTTPError(http.StatusUnauthorized, "invalid nonce")
	}

	delete(sess.Values, "state")
	delete(sess.Values, "nonce")
	delete(sess.Values, "verifier")
	sess.Values["sub"] = idToken.Subject // e.g. auth0|675..., github|12345
	sess.Values["id_token"] = rawIDToken
	saveToken(sess, token)
	if err := sess.Save(c.Request(), c.Response()); err != nil {
		return err
	}
	return c.Redirect(http.StatusFound, "/profile")
}

func saveToken(sess *sessions.Session, t *oauth2.Token) {
	sess.Values["access_token"] = t.AccessToken
	sess.Values["refresh_token"] = t.RefreshToken
	sess.Values["expiry"] = t.Expiry.Unix()
}

// currentToken returns a valid access token, refreshing it if expired.
// With Refresh Token Rotation, the new refresh token is persisted.
func (a *authenticator) currentToken(c echo.Context) (*oauth2.Token, error) {
	sess, _ := session.Get(sessionName, c)
	at, _ := sess.Values["access_token"].(string)
	if at == "" {
		return nil, errNotLoggedIn
	}
	rt, _ := sess.Values["refresh_token"].(string)
	exp, _ := sess.Values["expiry"].(int64)

	old := &oauth2.Token{AccessToken: at, RefreshToken: rt, TokenType: "Bearer", Expiry: time.Unix(exp, 0)}
	tok, err := a.config.TokenSource(c.Request().Context(), old).Token() // POST /oauth/token grant_type=refresh_token if expired
	if err != nil {
		return nil, err
	}
	if tok.AccessToken != at {
		saveToken(sess, tok)
		if err := sess.Save(c.Request(), c.Response()); err != nil {
			return nil, err
		}
	}
	return tok, nil
}

// GET /profile — call Auth0 /userinfo
func (a *authenticator) profile(c echo.Context) error {
	tok, err := a.currentToken(c)
	if err != nil {
		return c.Redirect(http.StatusFound, "/login")
	}
	req, _ := http.NewRequestWithContext(c.Request().Context(), http.MethodGet, "https://"+domain+"/userinfo", nil)
	tok.SetAuthHeader(req)
	return proxy(c, req)
}

// GET /orders — call the protected API with the access token
func (a *authenticator) orders(c echo.Context) error {
	tok, err := a.currentToken(c)
	if err != nil {
		return c.Redirect(http.StatusFound, "/login")
	}
	req, _ := http.NewRequestWithContext(c.Request().Context(), http.MethodGet, "http://localhost:8081/api/orders", nil)
	tok.SetAuthHeader(req)
	return proxy(c, req)
}

func proxy(c echo.Context, req *http.Request) error {
	resp, err := http.DefaultClient.Do(req)
	if err != nil {
		return echo.NewHTTPError(http.StatusBadGateway, err.Error())
	}
	defer resp.Body.Close()
	body, _ := io.ReadAll(resp.Body)
	return c.Blob(resp.StatusCode, resp.Header.Get("Content-Type"), body)
}

// GET /logout — clear local session, then end the Auth0 session
func (a *authenticator) logout(c echo.Context) error {
	sess, _ := session.Get(sessionName, c)
	idToken, _ := sess.Values["id_token"].(string)
	sess.Options.MaxAge = -1
	_ = sess.Save(c.Request(), c.Response())

	u, _ := url.Parse("https://" + domain + "/oidc/logout")
	q := u.Query()
	q.Set("id_token_hint", idToken)
	q.Set("post_logout_redirect_uri", "http://localhost:8080/") // must be in Allowed Logout URLs
	u.RawQuery = q.Encode()
	return c.Redirect(http.StatusFound, u.String())
}
```

### 6.3 API: validate access tokens (`api/main.go`)

The API uses Auth0's `go-jwt-middleware`, which downloads and caches the JWKS and checks the signature, `iss`, `aud`, and `exp`. Echo runs it through `echo.WrapMiddleware`.

```go
package main

import (
	"context"
	"log"
	"net/http"
	"net/url"
	"os"
	"slices"
	"strings"
	"time"

	jwtmiddleware "github.com/auth0/go-jwt-middleware/v2"
	"github.com/auth0/go-jwt-middleware/v2/jwks"
	"github.com/auth0/go-jwt-middleware/v2/validator"
	"github.com/labstack/echo/v4"
)

// CustomClaims picks up the space-separated "scope" claim from the access token.
type CustomClaims struct {
	Scope string `json:"scope"`
}

func (c *CustomClaims) Validate(context.Context) error { return nil }

func (c *CustomClaims) HasScope(s string) bool {
	return slices.Contains(strings.Fields(c.Scope), s)
}

func main() {
	issuerURL, err := url.Parse("https://" + os.Getenv("AUTH0_DOMAIN") + "/") // trailing slash matters
	if err != nil {
		log.Fatal(err)
	}

	provider := jwks.NewCachingProvider(issuerURL, 5*time.Minute)

	jwtValidator, err := validator.New(
		provider.KeyFunc,
		validator.RS256,
		issuerURL.String(),
		[]string{os.Getenv("AUTH0_AUDIENCE")},
		validator.WithCustomClaims(func() validator.CustomClaims { return &CustomClaims{} }),
		validator.WithAllowedClockSkew(time.Minute),
	)
	if err != nil {
		log.Fatal(err)
	}
	mw := jwtmiddleware.New(jwtValidator.ValidateToken)

	e := echo.New()

	api := e.Group("/api", echo.WrapMiddleware(mw.CheckJWT)) // 401 if token missing/invalid
	api.GET("/orders", listOrders, requireScope("read:orders"))
	api.POST("/orders", createOrder, requireScope("write:orders"))

	e.Logger.Fatal(e.Start(":8081"))
}

func validatedClaims(c echo.Context) *validator.ValidatedClaims {
	vc, _ := c.Request().Context().Value(jwtmiddleware.ContextKey{}).(*validator.ValidatedClaims)
	return vc
}

func requireScope(scope string) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c echo.Context) error {
			vc := validatedClaims(c)
			if vc == nil {
				return echo.NewHTTPError(http.StatusUnauthorized, "missing token")
			}
			cc, ok := vc.CustomClaims.(*CustomClaims)
			if !ok || !cc.HasScope(scope) {
				return echo.NewHTTPError(http.StatusForbidden, "insufficient scope: "+scope)
			}
			return next(c)
		}
	}
}

func listOrders(c echo.Context) error {
	sub := validatedClaims(c).RegisteredClaims.Subject // link app data to the Auth0 user
	return c.JSON(http.StatusOK, map[string]any{
		"user":   sub,
		"orders": []string{"ORD-001", "ORD-002"},
	})
}

func createOrder(c echo.Context) error {
	return c.JSON(http.StatusCreated, map[string]string{"id": "ORD-003"})
}
```

### 6.4 Run and test

```bash
# Terminal 1
go run ./api

# Terminal 2
go run ./webapp
# Open http://localhost:8080 -> Login -> /profile, then /orders, then /logout
```

To test the API directly with a M2M token (section 4.1):

```bash
TOKEN=$(curl -s -X POST "https://$AUTH0_DOMAIN/oauth/token" \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d grant_type=client_credentials \
  -d client_id={M2M_CLIENT_ID} -d client_secret={M2M_CLIENT_SECRET} \
  -d audience=$AUTH0_AUDIENCE | jq -r .access_token)

curl -i http://localhost:8081/api/orders -H "Authorization: Bearer $TOKEN"
```

| Result | Meaning |
|---|---|
| `200` | Token valid and has `read:orders` |
| `401` | Token missing, expired, wrong `iss`/`aud`, or bad signature |
| `403` | Token valid but scope missing. For M2M, grant the scope on the API's **Machine to Machine Applications** tab |

---

## 7. Troubleshooting

| Symptom | Cause / fix |
|---|---|
| Access token is short and not a JWT (opaque) | `audience` missing from the authorize/token request |
| No `refresh_token` in the response | Missing `offline_access` scope, **Allow Offline Access** off on the API, or Refresh Token grant not enabled |
| `Callback URL mismatch` | `redirect_uri` doesn't exactly match **Allowed Callback URLs** (scheme, port, path) |
| `unauthorized_client: Grant type 'password' not allowed` | Enable the Password grant in Advanced Settings → Grant Types |
| `invalid_grant` on refresh | Rotated token reused, or refresh token expired/revoked |
| `iss` validation fails | Auth0's issuer has a **trailing slash**: `https://{DOMAIN}/` |
| GitHub login returns no email | Add the `user:email` scope on the GitHub connection |

---

## 8. References

- Auth0 Pricing: <https://auth0.com/pricing>
- Authorization Code Flow with PKCE: <https://auth0.com/docs/get-started/authentication-and-authorization-flow/authorization-code-flow-with-pkce>
- Refresh Tokens: <https://auth0.com/docs/secure/tokens/refresh-tokens>
- Validate Access Tokens: <https://auth0.com/docs/secure/tokens/access-tokens/validate-access-tokens>
- Rate limits: <https://auth0.com/docs/troubleshoot/customer-support/operational-policies/rate-limit-policy>
