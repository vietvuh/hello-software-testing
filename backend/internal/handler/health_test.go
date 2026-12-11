package handler

import (
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"
)

func TestHealth(t *testing.T) {
	tests := []struct {
		name          string
		authorization string
	}{
		{name: "no authorization header"},
		{name: "with authorization header", authorization: "Bearer anything"},
	}

	for _, tt := range tests {
		t.Run("TC-HEALTH-01 health handler returns 200 UP/"+tt.name, func(t *testing.T) {
			req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/backend/v0/health", nil)
			if tt.authorization != "" {
				req.Header.Set("Authorization", tt.authorization)
			}
			rec := httptest.NewRecorder()
			c := echo.NewContext(req, rec, echo.New()) // Echo instance supplies the JSON serializer

			err := Health(c)

			require.NoError(t, err)
			assert.Equal(t, http.StatusOK, rec.Code)
			assert.True(t, strings.HasPrefix(rec.Header().Get("Content-Type"), "application/json"),
				"Content-Type was %q", rec.Header().Get("Content-Type"))
			assert.JSONEq(t, `{"status":"UP"}`, rec.Body.String())
			assert.Equal(t, "{\"status\":\"UP\"}\n", rec.Body.String())
		})
	}
}
