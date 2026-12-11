package apierror_test

import (
	"encoding/json"
	"net/http"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
)

// Implements requirements 1.3 and 1.4 of TK-4.
func TestConstructors(t *testing.T) {
	tests := []struct {
		name        string
		build       func() *apierror.Error
		wantStatus  int
		wantCode    string
		wantMessage string
		wantJSON    string
	}{
		{
			name:        "NotFound",
			build:       apierror.NotFound,
			wantStatus:  http.StatusNotFound,
			wantCode:    "ERR_NOT_FOUND",
			wantMessage: "Page not Found",
			wantJSON:    `{"error-code":"ERR_NOT_FOUND","error-message":"Page not Found"}`,
		},
		{
			name:        "IllegalToken",
			build:       apierror.IllegalToken,
			wantStatus:  http.StatusUnauthorized,
			wantCode:    "ERR_ILLEGAL_TOKEN",
			wantMessage: "Token is illegal",
			wantJSON:    `{"error-code":"ERR_ILLEGAL_TOKEN","error-message":"Token is illegal"}`,
		},
		{
			name:        "TokenRequired",
			build:       apierror.TokenRequired,
			wantStatus:  http.StatusUnauthorized,
			wantCode:    "ERR_TOKEN_REQUIRED",
			wantMessage: "Token is missing",
			wantJSON:    `{"error-code":"ERR_TOKEN_REQUIRED","error-message":"Token is missing"}`,
		},
		{
			name:        "Internal",
			build:       apierror.Internal,
			wantStatus:  http.StatusInternalServerError,
			wantCode:    "ERR_INTERNAL",
			wantMessage: "Internal server error",
			wantJSON:    `{"error-code":"ERR_INTERNAL","error-message":"Internal server error"}`,
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			e := tt.build()

			assert.Equal(t, tt.wantStatus, e.Status)
			assert.Equal(t, tt.wantStatus, e.StatusCode())
			assert.Equal(t, tt.wantCode, e.Code)
			assert.Equal(t, tt.wantMessage, e.Message)

			got, err := json.Marshal(e)
			require.NoError(t, err)
			assert.JSONEq(t, tt.wantJSON, string(got))
			assert.Equal(t, tt.wantJSON, string(got), "field order and exact bytes")
		})
	}
}
