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

func TestHello(t *testing.T) {
	tests := []struct {
		name    string
		appName string
		want    string // exact body bytes
	}{
		{
			name:    "default name",
			appName: "Hello Software Testing",
			want:    "{\"message\":\"Welcome to Hello Software Testing\"}\n",
		},
		{
			name:    "custom name",
			appName: "Demo",
			want:    "{\"message\":\"Welcome to Demo\"}\n",
		},
		{
			name:    "quotes and backslash are escaped",
			appName: `My "App" \ v1`,
			want:    "{\"message\":\"Welcome to My \\\"App\\\" \\\\ v1\"}\n",
		},
		{
			name:    "unicode is kept",
			appName: "Xin chào ☕",
			want:    "{\"message\":\"Welcome to Xin chào ☕\"}\n",
		},
	}

	for _, tt := range tests {
		t.Run("TC-HELLO-01 hello handler returns 200 welcome/"+tt.name, func(t *testing.T) {
			req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/backend/v0/hello", nil)
			rec := httptest.NewRecorder()
			c := echo.NewContext(req, rec, echo.New()) // Echo instance supplies the JSON serializer

			err := New(tt.appName).Hello(c)

			require.NoError(t, err)
			assert.Equal(t, http.StatusOK, rec.Code)
			assert.True(t, strings.HasPrefix(rec.Header().Get("Content-Type"), "application/json"),
				"Content-Type was %q", rec.Header().Get("Content-Type"))
			assert.JSONEq(t, tt.want, rec.Body.String())
			assert.Equal(t, tt.want, rec.Body.String())
		})
	}
}
