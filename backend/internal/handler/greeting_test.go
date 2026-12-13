package handler_test

import (
	"context"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
	"github.com/vietvuh/hello-software-testing/backend/internal/auth"
	"github.com/vietvuh/hello-software-testing/backend/internal/handler"
)

type anyToken struct{}

func (anyToken) Validate(context.Context, string) (auth.User, error) {
	return auth.User{Sub: "auth0|1", Name: "Test Student"}, nil
}

func TestGreeting(t *testing.T) {
	newContext := func(t *testing.T) (*echo.Context, *httptest.ResponseRecorder) {
		t.Helper()
		req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, "/backend/v0/greeting", nil)
		req.Header.Set(echo.HeaderAuthorization, "Bearer any")
		rec := httptest.NewRecorder()
		return echo.NewContext(req, rec, echo.New()), rec
	}
	greeting := handler.New("Test App").Greeting

	t.Run("answers a signed-in user", func(t *testing.T) {
		c, rec := newContext(t)

		require.NoError(t, auth.RequireJWT(anyToken{})(greeting)(c))

		assert.Equal(t, http.StatusOK, rec.Code)
		assert.JSONEq(t, `{"message":"Hello Test Student"}`, rec.Body.String())
	})

	t.Run("fails closed without the middleware", func(t *testing.T) {
		c, rec := newContext(t)

		err := greeting(c)

		var apiErr *apierror.Error
		require.ErrorAs(t, err, &apiErr)
		assert.Equal(t, http.StatusInternalServerError, apiErr.Status)
		assert.Empty(t, rec.Body.String())
	})
}
