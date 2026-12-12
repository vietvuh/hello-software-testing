package server

import (
	"io"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

const allowedOrigin = "http://localhost:5173"

func newTestServer(t *testing.T) *echo.Echo {
	t.Helper()
	logger := slog.New(slog.NewJSONHandler(io.Discard, nil))
	return New([]string{allowedOrigin}, logger)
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
