package server

import (
	"errors"
	"io"
	"log/slog"
	"net/http"
	"strings"
	"testing"
	"testing/quick"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/require"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
)

// Feature: tk-4-error-model-not-found, Property 4: Internal errors do not leak details
//
// Validates: Requirements 5.2, 5.3
func TestPropertyInternalErrorDoesNotLeak(t *testing.T) {
	const marker = "leak-marker-3b9c:"

	prop := func(suffix string) bool {
		text := marker + suffix // never empty

		e := New(testHandlers(), testRequireJWT(), []string{allowedOrigin}, slog.New(slog.NewJSONHandler(io.Discard, nil)))
		e.GET("/backend/v0/test/prop-internal", func(*echo.Context) error {
			return errors.New(text)
		})

		rec := serve(e, http.MethodGet, "/backend/v0/test/prop-internal", nil)
		want := apierror.Internal()

		return rec.Code == http.StatusInternalServerError &&
			rec.Body.String() != "" &&
			strings.TrimSpace(rec.Body.String()) == errorBodyJSON(t, want) &&
			!strings.Contains(rec.Body.String(), text) &&
			!strings.Contains(rec.Body.String(), marker)
	}

	require.NoError(t, quick.Check(prop, &quick.Config{MaxCount: 100}))
}
