package server

import (
	"encoding/json"
	"fmt"
	"net/http"
	"testing"
	"testing/quick"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/require"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
)

// Feature: tk-4-error-model-not-found, Property 3: Api_Error values are rendered as carried
//
// Validates: Requirements 4.1, 4.2
func TestPropertyAPIErrorRendered(t *testing.T) {
	e, _ := newCaptureServer(t)

	// quick.Check calls the property sequentially, so one shared variable is safe.
	var current error
	e.GET("/backend/v0/test/property-apierror", func(*echo.Context) error { return current })

	property := func(code, message string, statusSeed uint16, wraps uint8) bool {
		want := &apierror.Error{
			Status:  400 + int(statusSeed)%200, // 400..599
			Code:    code,
			Message: message,
		}
		var err error = want
		for i := 0; i < int(wraps)%4; i++ { // 0 to 3 wrapping levels
			err = fmt.Errorf("layer %d: %w", i, err)
		}
		current = err

		rec := serve(e, http.MethodGet, "/backend/v0/test/property-apierror", nil)
		if rec.Code != want.Status {
			t.Logf("status: got %d, want %d", rec.Code, want.Status)
			return false
		}
		var body map[string]string
		if jsonErr := json.Unmarshal(rec.Body.Bytes(), &body); jsonErr != nil {
			t.Logf("body is not JSON: %v", jsonErr)
			return false
		}
		return len(body) == 2 &&
			body["error-code"] == want.Code &&
			body["error-message"] == want.Message
	}

	require.NoError(t, quick.Check(property, &quick.Config{MaxCount: 100}))
}
