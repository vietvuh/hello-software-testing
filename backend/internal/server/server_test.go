package server

import (
	"bytes"
	"context"
	"errors"
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/vietvuh/hello-software-testing/backend/internal/auth"
	"github.com/vietvuh/hello-software-testing/backend/internal/handler"
)

const allowedOrigin = "http://localhost:5173"

func testHandlers() *handler.Handlers {
	return handler.New("Test App")
}

const goodToken = "good-token"

// stubValidator accepts goodToken only. Token checks are tested in package auth.
type stubValidator struct{}

func (stubValidator) Validate(_ context.Context, token string) (auth.User, error) {
	if token != goodToken {
		return auth.User{}, errors.New("bad token")
	}
	return auth.User{Sub: "auth0|1", Name: "Test Student"}, nil
}

func testRequireJWT() echo.MiddlewareFunc { return auth.RequireJWT(stubValidator{}) }

func newTestServer(t *testing.T) *echo.Echo {
	t.Helper()
	logger := slog.New(slog.NewJSONHandler(io.Discard, nil))
	return New(testHandlers(), testRequireJWT(), []string{allowedOrigin}, logger)
}

func TestRequestIDHeader(t *testing.T) {
	e := newTestServer(t)

	t.Run("generated when absent", func(t *testing.T) {
		rec := httptest.NewRecorder()
		e.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/backend/v0/none", nil))
		assert.NotEmpty(t, rec.Header().Get(echo.HeaderXRequestID))
	})

	t.Run("passed through when present", func(t *testing.T) {
		req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/backend/v0/none", nil)
		req.Header.Set(echo.HeaderXRequestID, "abc-123")
		rec := httptest.NewRecorder()
		e.ServeHTTP(rec, req)
		assert.Equal(t, "abc-123", rec.Header().Get(echo.HeaderXRequestID))
	})
}

func TestCORS(t *testing.T) {
	e := newTestServer(t)

	tests := []struct {
		name   string
		origin string
		want   string
	}{
		{"allowed origin", allowedOrigin, allowedOrigin},
		{"other origin", "http://evil.example", ""},
		{"no origin", "", ""},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/backend/v0/none", nil)
			if tt.origin != "" {
				req.Header.Set(echo.HeaderOrigin, tt.origin)
			}
			rec := httptest.NewRecorder()
			e.ServeHTTP(rec, req)
			assert.Equal(t, tt.want, rec.Header().Get(echo.HeaderAccessControlAllowOrigin))
		})
	}
}

func TestCORSPreflight(t *testing.T) {
	e := newTestServer(t)
	req := httptest.NewRequestWithContext(t.Context(), http.MethodOptions, "/backend/v0/none", nil)
	req.Header.Set(echo.HeaderOrigin, allowedOrigin)
	req.Header.Set(echo.HeaderAccessControlRequestMethod, http.MethodGet)
	rec := httptest.NewRecorder()
	e.ServeHTTP(rec, req)

	require.Equal(t, http.StatusNoContent, rec.Code)
	assert.Equal(t, allowedOrigin, rec.Header().Get(echo.HeaderAccessControlAllowOrigin))
	// HEAD is not advertised, because it returns 404
	assert.Equal(t, "GET,OPTIONS", rec.Header().Get(echo.HeaderAccessControlAllowMethods))
}

func TestRecoverFromPanic(t *testing.T) {
	e := newTestServer(t)
	e.GET("/panic", func(*echo.Context) error { panic("boom") })

	rec := httptest.NewRecorder()
	e.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/panic", nil))
	assert.Equal(t, http.StatusInternalServerError, rec.Code)
}

func TestHealthEndpoint(t *testing.T) {
	e := newTestServer(t)

	tests := []struct {
		name string
		auth string
	}{
		{"no authorization", ""},
		{"with authorization", "Bearer anything"},
	}
	for _, tt := range tests {
		t.Run("TC-HEALTH-02 GET /backend/v0/health through the router "+tt.name, func(t *testing.T) {
			req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/backend/v0/health", nil)
			if tt.auth != "" {
				req.Header.Set(echo.HeaderAuthorization, tt.auth)
			}
			rec := httptest.NewRecorder()
			e.ServeHTTP(rec, req)

			assert.Equal(t, http.StatusOK, rec.Code)
			assert.Contains(t, rec.Header().Get(echo.HeaderContentType), "application/json")
			assert.Equal(t, "{\"status\":\"UP\"}\n", rec.Body.String())
			assert.NotEmpty(t, rec.Header().Get(echo.HeaderXRequestID))
		})
	}
}

func TestHealthNotFoundCases(t *testing.T) {
	e := newTestServer(t)

	tests := []struct {
		method string
		path   string
	}{
		{http.MethodPost, "/backend/v0/health"},
		{http.MethodPut, "/backend/v0/health"},
		{http.MethodPatch, "/backend/v0/health"},
		{http.MethodDelete, "/backend/v0/health"},
		{http.MethodGet, "/backend/v1/health"},
		{http.MethodGet, "/backend/v0/health/"},
		{http.MethodGet, "/backend/v0/healthz"},
	}
	for _, tt := range tests {
		t.Run("TC-HEALTH-03 other methods and paths on health return 404 "+tt.method+" "+tt.path, func(t *testing.T) {
			rec := httptest.NewRecorder()
			e.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), tt.method, tt.path, nil))

			assert.Equal(t, http.StatusNotFound, rec.Code)
			assert.Contains(t, rec.Header().Get(echo.HeaderContentType), "application/json")
			assert.Empty(t, rec.Header().Get("Allow"))
			assert.JSONEq(t, `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`, rec.Body.String())
		})
	}
}

func TestHelloEndpoint(t *testing.T) {
	e := newTestServer(t)

	tests := []struct {
		name   string
		origin string
		want   string // Access-Control-Allow-Origin
	}{
		{"no origin", "", ""},
		{"allowed origin", allowedOrigin, allowedOrigin},
		{"other origin", "http://evil.example", ""},
	}
	for _, tt := range tests {
		t.Run("TC-HELLO-08 GET /backend/v0/hello through the router "+tt.name, func(t *testing.T) {
			req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/backend/v0/hello", nil)
			if tt.origin != "" {
				req.Header.Set(echo.HeaderOrigin, tt.origin)
			}
			rec := httptest.NewRecorder()
			e.ServeHTTP(rec, req)

			assert.Equal(t, http.StatusOK, rec.Code)
			assert.Contains(t, rec.Header().Get(echo.HeaderContentType), "application/json")
			assert.Equal(t, "{\"message\":\"Welcome to Test App\"}\n", rec.Body.String())
			assert.Equal(t, tt.want, rec.Header().Get(echo.HeaderAccessControlAllowOrigin))
		})
	}
}

func TestHelloMethods(t *testing.T) {
	e := newTestServer(t)

	for _, method := range []string{http.MethodPost, http.MethodPut, http.MethodPatch, http.MethodDelete, http.MethodHead} {
		t.Run("TC-HELLO-06 other methods on hello return 404 "+method, func(t *testing.T) {
			rec := httptest.NewRecorder()
			e.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), method, "/backend/v0/hello", nil))

			assert.Equal(t, http.StatusNotFound, rec.Code)
			assert.Empty(t, rec.Header().Get("Allow"))
			// A real server drops the HEAD body; the recorder keeps it, so it is not checked.
			if method != http.MethodHead {
				assert.JSONEq(t, `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`, rec.Body.String())
			}
		})
	}

	t.Run("TC-HELLO-07 OPTIONS on hello returns 204", func(t *testing.T) {
		rec := httptest.NewRecorder()
		e.ServeHTTP(rec, httptest.NewRequestWithContext(t.Context(), http.MethodOptions, "/backend/v0/hello", nil))
		assert.Equal(t, http.StatusNoContent, rec.Code)
	})
}

const (
	greetingPath  = "/backend/v0/greeting"
	requiredBody  = `{"error-code":"ERR_TOKEN_REQUIRED","error-message":"Token is missing"}`
	illegalBody   = `{"error-code":"ERR_ILLEGAL_TOKEN","error-message":"Token is illegal"}`
	notFoundBody  = `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`
	greetingBody  = `{"message":"Hello Test Student"}`
	junkAuthValue = "Bearer junk"
)

func TestPublicAndPrivateRoutes(t *testing.T) {
	e := newTestServer(t)

	tests := []struct {
		name     string
		method   string
		path     string
		auth     string
		wantCode int
		wantBody string // "" means not checked
	}{
		{"greeting without a token", http.MethodGet, greetingPath, "", http.StatusUnauthorized, requiredBody},
		{"greeting with a bad token", http.MethodGet, greetingPath, junkAuthValue, http.StatusUnauthorized, illegalBody},
		{"greeting with a good token", http.MethodGet, greetingPath, "Bearer " + goodToken, http.StatusOK, greetingBody},
		{"hello ignores a bad token", http.MethodGet, "/backend/v0/hello", junkAuthValue, http.StatusOK, ""},
		{"health ignores a bad token", http.MethodGet, "/backend/v0/health", junkAuthValue, http.StatusOK, ""},
		{"POST greeting is not found", http.MethodPost, greetingPath, "", http.StatusNotFound, notFoundBody},
		{"trailing slash is not found", http.MethodGet, greetingPath + "/", "", http.StatusNotFound, notFoundBody},
		{"unknown path is not found", http.MethodGet, "/backend/v0/nope", "", http.StatusNotFound, notFoundBody},
		{"OPTIONS needs no token", http.MethodOptions, greetingPath, "", http.StatusNoContent, ""},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			req := httptest.NewRequestWithContext(t.Context(), tt.method, tt.path, nil)
			if tt.auth != "" {
				req.Header.Set(echo.HeaderAuthorization, tt.auth)
			}
			req.Header.Set(echo.HeaderOrigin, allowedOrigin)
			rec := httptest.NewRecorder()
			e.ServeHTTP(rec, req)

			assert.Equal(t, tt.wantCode, rec.Code)
			// The frontend must be able to read a 401.
			assert.Equal(t, allowedOrigin, rec.Header().Get(echo.HeaderAccessControlAllowOrigin))
			if tt.wantBody != "" {
				assert.JSONEq(t, tt.wantBody, rec.Body.String())
			}
		})
	}
}

func TestTokenIsNotLogged(t *testing.T) {
	var log bytes.Buffer
	e := New(testHandlers(), testRequireJWT(), []string{allowedOrigin}, slog.New(slog.NewJSONHandler(&log, nil)))

	for _, token := range []string{goodToken, "rejected-token"} {
		req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, greetingPath, nil)
		req.Header.Set(echo.HeaderAuthorization, "Bearer "+token)
		e.ServeHTTP(httptest.NewRecorder(), req)
	}

	assert.Contains(t, log.String(), greetingPath, "TC-JWT-09 both requests are logged")
	for _, secret := range []string{goodToken, "rejected-token", "Bearer", echo.HeaderAuthorization} {
		assert.NotContains(t, log.String(), secret, "TC-JWT-09")
	}
}
