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

const allowedOrigin = "http://localhost:3000"

func newTestServer(t *testing.T) *echo.Echo {
	t.Helper()
	logger := slog.New(slog.NewJSONHandler(io.Discard, nil))
	return New([]string{allowedOrigin}, logger)
}

func TestRequestIDHeader(t *testing.T) {
	e := newTestServer(t)

	t.Run("generated when absent", func(t *testing.T) {
		rec := httptest.NewRecorder()
		e.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/backend/v0/none", nil))
		assert.NotEmpty(t, rec.Header().Get(echo.HeaderXRequestID))
	})

	t.Run("passed through when present", func(t *testing.T) {
		req := httptest.NewRequest(http.MethodGet, "/backend/v0/none", nil)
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
			req := httptest.NewRequest(http.MethodGet, "/backend/v0/none", nil)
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
	req := httptest.NewRequest(http.MethodOptions, "/backend/v0/none", nil)
	req.Header.Set(echo.HeaderOrigin, allowedOrigin)
	req.Header.Set(echo.HeaderAccessControlRequestMethod, http.MethodGet)
	rec := httptest.NewRecorder()
	e.ServeHTTP(rec, req)

	require.Equal(t, http.StatusNoContent, rec.Code)
	assert.Equal(t, allowedOrigin, rec.Header().Get(echo.HeaderAccessControlAllowOrigin))
}

func TestRecoverFromPanic(t *testing.T) {
	e := newTestServer(t)
	e.GET("/panic", func(*echo.Context) error { panic("boom") })

	rec := httptest.NewRecorder()
	e.ServeHTTP(rec, httptest.NewRequest(http.MethodGet, "/panic", nil))
	assert.Equal(t, http.StatusInternalServerError, rec.Code)
}
