package server

import (
	"bytes"
	"context"
	"encoding/json"
	"errors"
	"fmt"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
)

const (
	panicMarker = "PANIC-MARKER-7f3a"
	authMarker  = "AUTH-SECRET-MARKER-91c2"
	errorMarker = "db-connection-lost-5d1e"
)

// newCaptureServer returns a server built by New whose logger writes to the returned buffer.
// Helpers below are shared with the property tests (tasks 2.3 to 2.6).
func newCaptureServer(t *testing.T) (*echo.Echo, *bytes.Buffer) {
	t.Helper()
	buf := &bytes.Buffer{}
	logger := slog.New(slog.NewJSONHandler(buf, nil))
	e := New(testHandlers(), testRequireJWT(), []string{allowedOrigin}, logger)
	registerTestRoutes(e)
	return e, buf
}

// registerTestRoutes adds routes that exercise each branch of the error handler.
func registerTestRoutes(e *echo.Echo) {
	e.GET("/backend/v0/test/ok", func(c *echo.Context) error {
		return c.JSON(http.StatusOK, map[string]string{"message": "ok"})
	})
	e.GET("/backend/v0/test/write-then-error", func(c *echo.Context) error {
		if err := c.JSON(http.StatusOK, map[string]string{"message": "partial"}); err != nil {
			return err
		}
		return errors.New("late failure")
	})
	e.GET("/backend/v0/test/token-required", func(*echo.Context) error { return apierror.TokenRequired() })
	e.GET("/backend/v0/test/illegal-token", func(*echo.Context) error { return apierror.IllegalToken() })
	e.GET("/backend/v0/test/wrapped", func(*echo.Context) error {
		return fmt.Errorf("auth middleware: %w", apierror.IllegalToken())
	})
	e.GET("/backend/v0/test/panic", func(*echo.Context) error { panic(panicMarker) })
	e.GET("/backend/v0/test/plain-error", func(*echo.Context) error { return errors.New(errorMarker) })
}

// serve runs one request through the full router.
func serve(e *echo.Echo, method, path string, headers map[string]string) *httptest.ResponseRecorder {
	req := httptest.NewRequestWithContext(context.Background(), method, path, nil)
	for k, v := range headers {
		req.Header.Set(k, v)
	}
	rec := httptest.NewRecorder()
	e.ServeHTTP(rec, req)
	return rec
}

// errorBodyJSON is the exact JSON of an Error_Body, for byte-exact comparison.
func errorBodyJSON(t *testing.T, want *apierror.Error) string {
	t.Helper()
	b, err := json.Marshal(want)
	require.NoError(t, err)
	return string(b)
}

// assertErrorResponse checks status, JSON content type, exact body and absence of Allow.
func assertErrorResponse(t *testing.T, rec *httptest.ResponseRecorder, want *apierror.Error) {
	t.Helper()
	assert.Equal(t, want.Status, rec.Code)
	assert.Contains(t, rec.Header().Get(echo.HeaderContentType), echo.MIMEApplicationJSON)
	assert.Empty(t, rec.Header().Values(echo.HeaderAllow))
	assert.JSONEq(t, errorBodyJSON(t, want), rec.Body.String())
}

func TestNotFoundUnderBackend(t *testing.T) {
	e, _ := newCaptureServer(t)

	tests := []struct {
		name   string
		method string
		path   string
	}{
		{"TC-ERR-01 not found under /backend", http.MethodGet, "/backend/v0/nope"},
		{"TC-ERR-02 unknown version", http.MethodGet, "/backend/v1/health"},
		{"TC-ERR-03 POST on health", http.MethodPost, "/backend/v0/health"},
		{"TC-ERR-04 DELETE on health", http.MethodDelete, "/backend/v0/health"},
		{"TC-ERR-05 bare /backend", http.MethodGet, "/backend"},
		{"TC-ERR-06 /backend/", http.MethodGet, "/backend/"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := serve(e, tt.method, tt.path, nil)
			assertErrorResponse(t, rec, apierror.NotFound())
		})
	}
}

func TestNotFoundDropsAllowHeaderOn405(t *testing.T) {
	e, _ := newCaptureServer(t)
	// Registered on a path whose other methods make Echo answer 405 with an Allow header.
	rec := serve(e, http.MethodPost, "/backend/v0/test/ok", nil)
	assertErrorResponse(t, rec, apierror.NotFound())
}

func TestHandlerResponses(t *testing.T) {
	e, _ := newCaptureServer(t)

	t.Run("TC-ERR-07 successful route is unaffected", func(t *testing.T) {
		rec := serve(e, http.MethodGet, "/backend/v0/test/ok", nil)
		assert.Equal(t, http.StatusOK, rec.Code)
		assert.JSONEq(t, `{"message":"ok"}`, rec.Body.String())
	})

	t.Run("TC-ERR-08 committed response is left unchanged", func(t *testing.T) {
		rec := serve(e, http.MethodGet, "/backend/v0/test/write-then-error", nil)
		assert.Equal(t, http.StatusOK, rec.Code)
		assert.JSONEq(t, `{"message":"partial"}`, rec.Body.String())
	})

	t.Run("TC-ERR-09 token required", func(t *testing.T) {
		rec := serve(e, http.MethodGet, "/backend/v0/test/token-required", nil)
		assertErrorResponse(t, rec, apierror.TokenRequired())
		assert.JSONEq(t, `{"error-code":"ERR_TOKEN_REQUIRED","error-message":"Token is missing"}`, rec.Body.String())
	})

	t.Run("TC-ERR-10 illegal token", func(t *testing.T) {
		rec := serve(e, http.MethodGet, "/backend/v0/test/illegal-token", nil)
		assertErrorResponse(t, rec, apierror.IllegalToken())
		assert.JSONEq(t, `{"error-code":"ERR_ILLEGAL_TOKEN","error-message":"Token is illegal"}`, rec.Body.String())
	})

	t.Run("TC-ERR-11 wrapped api error is rendered as carried", func(t *testing.T) {
		rec := serve(e, http.MethodGet, "/backend/v0/test/wrapped", nil)
		assertErrorResponse(t, rec, apierror.IllegalToken())
	})
}

func TestInternalError(t *testing.T) {
	t.Run("TC-ERR-12 panic returns ERR_INTERNAL without details", func(t *testing.T) {
		e, _ := newCaptureServer(t)
		rec := serve(e, http.MethodGet, "/backend/v0/test/panic", nil)
		assertErrorResponse(t, rec, apierror.Internal())
		assert.NotContains(t, rec.Body.String(), panicMarker)
		assert.NotContains(t, rec.Body.String(), "goroutine")
	})

	t.Run("TC-ERR-13 internal error is logged with its text but not the Authorization value", func(t *testing.T) {
		e, logs := newCaptureServer(t)
		rec := serve(e, http.MethodGet, "/backend/v0/test/plain-error",
			map[string]string{echo.HeaderAuthorization: "Bearer " + authMarker})
		assertErrorResponse(t, rec, apierror.Internal())
		assert.NotContains(t, rec.Body.String(), errorMarker)
		assert.Contains(t, logs.String(), errorMarker)
		assert.NotContains(t, logs.String(), authMarker)
	})
}

func TestOutsideBackendKeepsEchoDefault(t *testing.T) {
	e, _ := newCaptureServer(t)

	tests := []struct {
		name string
		path string
	}{
		{"TC-ERR-14 /backendx is not a backend path", "/backendx/anything"},
		{"TC-ERR-15 unrelated path", "/other"},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			rec := serve(e, http.MethodGet, tt.path, nil)
			assert.Equal(t, http.StatusNotFound, rec.Code)
			assert.NotContains(t, rec.Body.String(), "error-code")
		})
	}
}
