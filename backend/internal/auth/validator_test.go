package auth

import (
	"bytes"
	"crypto/rand"
	"crypto/rsa"
	"encoding/base64"
	"encoding/json"
	"log/slog"
	"maps"
	"net/http"
	"net/http/httptest"
	"strings"
	"sync"
	"testing"
	"time"

	"github.com/lestrrat-go/jwx/v3/jwa"
	"github.com/lestrrat-go/jwx/v3/jwk"
	"github.com/lestrrat-go/jwx/v3/jws"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

const (
	testDomain   = "tenant.test"
	testIssuer   = "https://tenant.test/"
	testAudience = "https://api.test"
)

// testNow is the fixed clock of the validator under test. Claims are whole seconds.
var testNow = time.Date(2026, 12, 12, 10, 0, 0, 0, time.UTC)

// newKey returns an RSA private key with a key ID.
func newKey(t *testing.T, kid string) jwk.Key {
	t.Helper()
	raw, err := rsa.GenerateKey(rand.Reader, 2048)
	require.NoError(t, err)
	key, err := jwk.Import(raw)
	require.NoError(t, err)
	require.NoError(t, key.Set(jwk.KeyIDKey, kid))
	return key
}

// fakeJWKS stands in for the Auth0 key endpoint. The real Auth0 is never called.
type fakeJWKS struct {
	mu   sync.Mutex
	body []byte
	down bool
	hits int
	url  string
}

func newFakeJWKS(t *testing.T, keys ...jwk.Key) *fakeJWKS {
	t.Helper()
	f := &fakeJWKS{}
	f.publish(t, keys...)
	srv := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		f.mu.Lock()
		defer f.mu.Unlock()
		f.hits++
		if f.down {
			w.WriteHeader(http.StatusInternalServerError)
			return
		}
		_, _ = w.Write(f.body)
	}))
	t.Cleanup(srv.Close)
	f.url = srv.URL
	return f
}

// publish replaces the served keys with the public halves of keys.
func (f *fakeJWKS) publish(t *testing.T, keys ...jwk.Key) {
	t.Helper()
	set := jwk.NewSet()
	for _, key := range keys {
		public, err := jwk.PublicKeyOf(key)
		require.NoError(t, err)
		require.NoError(t, set.AddKey(public))
	}
	body, err := json.Marshal(set)
	require.NoError(t, err)
	f.mu.Lock()
	defer f.mu.Unlock()
	f.body = body
}

func (f *fakeJWKS) setDown() {
	f.mu.Lock()
	defer f.mu.Unlock()
	f.down = true
}

func (f *fakeJWKS) requests() int {
	f.mu.Lock()
	defer f.mu.Unlock()
	return f.hits
}

func newTestValidator(jwks *fakeJWKS, logger *slog.Logger) *Auth0Validator {
	v := NewAuth0Validator(testDomain, testAudience, logger)
	v.keys.url = jwks.url
	v.now = func() time.Time { return testNow }
	return v
}

func discardLogger() *slog.Logger { return slog.New(slog.DiscardHandler) }

// claims returns a valid payload changed by overrides. A nil value removes the claim.
func claims(overrides map[string]any) map[string]any {
	c := map[string]any{
		"iss": testIssuer,
		"aud": []string{testAudience, testIssuer + "userinfo"},
		"sub": "auth0|1",
		"exp": testNow.Add(time.Hour).Unix(),
	}
	maps.Copy(c, overrides)
	maps.DeleteFunc(c, func(_ string, v any) bool { return v == nil })
	return c
}

func sign(t *testing.T, alg jwa.SignatureAlgorithm, key any, payload map[string]any) string {
	t.Helper()
	body, err := json.Marshal(payload)
	require.NoError(t, err)
	token, err := jws.Sign(body, jws.WithKey(alg, key))
	require.NoError(t, err)
	return string(token)
}

// validateCases signs each payload with the tenant key and checks whether it is accepted.
func validateCases(t *testing.T, cases []struct {
	name      string
	overrides map[string]any
	accepted  bool
},
) {
	t.Helper()
	key := newKey(t, "A")
	v := newTestValidator(newFakeJWKS(t, key), discardLogger())
	for _, tt := range cases {
		t.Run(tt.name, func(t *testing.T) {
			_, err := v.Validate(t.Context(), sign(t, jwa.RS256(), key, claims(tt.overrides)))
			if tt.accepted {
				assert.NoError(t, err)
			} else {
				assert.Error(t, err)
			}
		})
	}
}

func TestExpiry(t *testing.T) {
	t.Run("TC-JWT-01", func(t *testing.T) {
		validateCases(t, []struct {
			name      string
			overrides map[string]any
			accepted  bool
		}{
			{"exp in one hour", nil, true},
			{"exp one hour ago", map[string]any{"exp": testNow.Add(-time.Hour).Unix()}, false},
			{"no exp", map[string]any{"exp": nil}, false},
		})
	})
}

func TestClockSkew(t *testing.T) {
	at := func(d time.Duration) int64 { return testNow.Add(d).Unix() }
	t.Run("TC-JWT-02", func(t *testing.T) {
		validateCases(t, []struct {
			name      string
			overrides map[string]any
			accepted  bool
		}{
			{"expired just inside the skew", map[string]any{"exp": at(-clockSkew + time.Second)}, true},
			{"expired just past the skew", map[string]any{"exp": at(-clockSkew - time.Second)}, false},
			{"nbf just inside the skew", map[string]any{"nbf": at(clockSkew - time.Second)}, true},
			{"nbf just past the skew", map[string]any{"nbf": at(clockSkew + time.Second)}, false},
		})
	})
}

func TestIssuer(t *testing.T) {
	t.Run("TC-JWT-03", func(t *testing.T) {
		validateCases(t, []struct {
			name      string
			overrides map[string]any
			accepted  bool
		}{
			{"our tenant", nil, true},
			{"no trailing slash", map[string]any{"iss": "https://tenant.test"}, false},
			{"another issuer", map[string]any{"iss": "https://other.example/"}, false},
			{"no issuer", map[string]any{"iss": nil}, false},
		})
	})
}

func TestAudience(t *testing.T) {
	t.Run("TC-JWT-04", func(t *testing.T) {
		validateCases(t, []struct {
			name      string
			overrides map[string]any
			accepted  bool
		}{
			{"our audience as a string", map[string]any{"aud": testAudience}, true},
			{"array with our audience", nil, true},
			{"another string", map[string]any{"aud": "client-id"}, false},
			{"array without our audience", map[string]any{"aud": []string{"client-id"}}, false},
			{"no audience", map[string]any{"aud": nil}, false},
		})
	})
}

func TestUserClaims(t *testing.T) {
	key := newKey(t, "A")
	v := newTestValidator(newFakeJWKS(t, key), discardLogger())
	tests := []struct {
		name      string
		overrides map[string]any
		want      User
		wantErr   bool
	}{
		{name: "name claim", overrides: map[string]any{nameClaim: "Test Student"}, want: User{"auth0|1", "Test Student"}},
		{name: "no name claim", want: User{"auth0|1", "auth0|1"}},
		{name: "empty name claim", overrides: map[string]any{nameClaim: ""}, want: User{"auth0|1", "auth0|1"}},
		{name: "name is not a string", overrides: map[string]any{nameClaim: 7}, want: User{"auth0|1", "auth0|1"}},
		{name: "no sub", overrides: map[string]any{"sub": nil}, wantErr: true},
	}
	for _, tt := range tests {
		t.Run("TC-JWT-05 "+tt.name, func(t *testing.T) {
			user, err := v.Validate(t.Context(), sign(t, jwa.RS256(), key, claims(tt.overrides)))
			assert.Equal(t, tt.wantErr, err != nil, "error: %v", err)
			assert.Equal(t, tt.want, user)
		})
	}
}

// The black-box cases TC-GREET-06 to 09 check the same rules over HTTP.
func TestRejectedTokens(t *testing.T) {
	key, other := newKey(t, "A"), newKey(t, "A")
	v := newTestValidator(newFakeJWKS(t, key), discardLogger())
	valid := sign(t, jwa.RS256(), key, claims(nil))

	raw, err := rsa.GenerateKey(rand.Reader, 2048)
	require.NoError(t, err)
	encode := base64.RawURLEncoding.EncodeToString
	payload, err := json.Marshal(claims(map[string]any{"sub": "auth0|2"}))
	require.NoError(t, err)
	parts := strings.Split(valid, ".")

	tokens := map[string]string{
		"not a JWT":             "not-a-jwt",
		"two parts":             "abc.def",
		"not base64 JSON":       "abc.def.ghi",
		"signed by another key": sign(t, jwa.RS256(), other, claims(nil)),
		"no kid":                sign(t, jwa.RS256(), raw, claims(nil)),
		"PS256 with our key":    sign(t, jwa.PS256(), key, claims(nil)),
		"HS256":                 sign(t, jwa.HS256(), []byte("a-secret-of-at-least-32-bytes-long"), claims(nil)),
		"alg none":              encode([]byte(`{"alg":"none","kid":"A"}`)) + "." + parts[1] + ".",
		"changed payload":       parts[0] + "." + encode(payload) + "." + parts[2],
	}
	_, err = v.Validate(t.Context(), valid)
	require.NoError(t, err, "the unchanged token is accepted")
	for name, token := range tokens {
		t.Run(name, func(t *testing.T) {
			_, err := v.Validate(t.Context(), token)
			assert.Error(t, err)
		})
	}
}

func TestKeyCache(t *testing.T) {
	keyA, keyB := newKey(t, "A"), newKey(t, "B")
	tokenA := sign(t, jwa.RS256(), keyA, claims(nil))
	tokenB := sign(t, jwa.RS256(), keyB, claims(nil))

	t.Run("TC-JWT-06 no fetch until a token needs one", func(t *testing.T) {
		jwks := newFakeJWKS(t, keyA)
		newTestValidator(jwks, discardLogger())
		assert.Zero(t, jwks.requests())
	})

	t.Run("TC-JWT-06 cached, then refreshed for an unknown kid", func(t *testing.T) {
		jwks := newFakeJWKS(t, keyA)
		v := newTestValidator(jwks, discardLogger())
		for range 2 {
			_, err := v.Validate(t.Context(), tokenA)
			require.NoError(t, err)
		}
		assert.Equal(t, 1, jwks.requests())

		jwks.publish(t, keyA, keyB)
		v.keys.triedAt = time.Time{} // the pause has passed
		_, err := v.Validate(t.Context(), tokenB)
		require.NoError(t, err)
		assert.Equal(t, 2, jwks.requests())
	})

	t.Run("TC-JWT-06 unknown kids cause one fetch per pause", func(t *testing.T) {
		jwks := newFakeJWKS(t, keyA)
		v := newTestValidator(jwks, discardLogger())
		for range 5 {
			_, err := v.Validate(t.Context(), tokenB)
			require.Error(t, err)
		}
		assert.Equal(t, 1, jwks.requests())
	})

	t.Run("TC-JWT-06 a removed key stops working after the maximum age", func(t *testing.T) {
		jwks := newFakeJWKS(t, keyA)
		v := newTestValidator(jwks, discardLogger())
		_, err := v.Validate(t.Context(), tokenA)
		require.NoError(t, err)

		jwks.publish(t, keyB)
		v.keys.fetchedAt = time.Now().Add(-keysMaxAge - time.Second)
		v.keys.triedAt = time.Time{}
		_, err = v.Validate(t.Context(), tokenA)
		assert.Error(t, err)
	})

	t.Run("TC-JWT-07 cached keys survive an outage", func(t *testing.T) {
		jwks := newFakeJWKS(t, keyA)
		var log bytes.Buffer
		v := newTestValidator(jwks, slog.New(slog.NewJSONHandler(&log, nil)))
		_, err := v.Validate(t.Context(), tokenA)
		require.NoError(t, err)

		jwks.setDown()
		v.keys.fetchedAt, v.keys.triedAt = time.Time{}, time.Time{}
		_, err = v.Validate(t.Context(), tokenA)
		require.NoError(t, err)
		assert.Equal(t, 2, jwks.requests())
		assert.Contains(t, log.String(), "fetch signing keys failed")
		assert.NotContains(t, log.String(), tokenA)
	})

	t.Run("TC-JWT-07 no keys means no access", func(t *testing.T) {
		jwks := newFakeJWKS(t, keyA)
		jwks.setDown()
		v := newTestValidator(jwks, discardLogger())
		_, err := v.Validate(t.Context(), tokenA)
		assert.Error(t, err)
	})
}

func TestNewAuth0ValidatorURLs(t *testing.T) {
	v := NewAuth0Validator("your-tenant.us.auth0.com", testAudience, discardLogger())
	assert.Equal(t, "https://your-tenant.us.auth0.com/", v.issuer)
	assert.Equal(t, "https://your-tenant.us.auth0.com/.well-known/jwks.json", v.keys.url)
}
