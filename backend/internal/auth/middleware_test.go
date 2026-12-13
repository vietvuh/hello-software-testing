package auth

import (
	"context"
	"errors"
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/labstack/echo/v5"
	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
)

// stubValidator accepts the token "good" and records what it was asked.
type stubValidator struct{ seen []string }

func (s *stubValidator) Validate(_ context.Context, token string) (User, error) {
	s.seen = append(s.seen, token)
	if token != "good" {
		return User{}, errors.New("bad token")
	}
	return User{Sub: "auth0|1", Name: "Test Student"}, nil
}

// TC-GREET-02 to 05 at unit level: the header rules, including DEC-29.
func TestRequireJWT(t *testing.T) {
	required, illegal := apierror.TokenRequired(), apierror.IllegalToken()
	tests := []struct {
		name    string
		header  string // "" means no header
		target  string
		cookie  string
		wantErr *apierror.Error
		wantRan bool
	}{
		{name: "valid token", header: "Bearer good", wantRan: true},
		{name: "lower case scheme", header: "bearer good", wantRan: true},
		{name: "no header", wantErr: required},
		{name: "only spaces", header: "   ", wantErr: required},
		{name: "bare scheme", header: "Bearer", wantErr: required},
		{name: "scheme and spaces", header: "Bearer    ", wantErr: required},
		{name: "token in query", target: "/?access_token=good", wantErr: required},
		{name: "token in cookie", cookie: "access_token=good", wantErr: required},
		{name: "basic scheme", header: "Basic dXNlcjpwYXNz", wantErr: illegal},
		{name: "no scheme", header: "good", wantErr: illegal},
		{name: "no space", header: "Bearergood", wantErr: illegal},
		{name: "rejected token", header: "Bearer bad", wantErr: illegal},
		{name: "two words", header: "Bearer good extra", wantErr: illegal},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			target := tt.target
			if target == "" {
				target = "/"
			}
			req := httptest.NewRequestWithContext(t.Context(), http.MethodGet, target, nil)
			if tt.header != "" {
				req.Header.Set(echo.HeaderAuthorization, tt.header)
			}
			if tt.cookie != "" {
				req.Header.Set(echo.HeaderCookie, tt.cookie)
			}
			c := echo.NewContext(req, httptest.NewRecorder(), echo.New())

			var ran bool
			var user User
			handler := RequireJWT(&stubValidator{})(func(c *echo.Context) error {
				ran = true
				user, _ = UserFrom(c.Request().Context())
				return nil
			})
			err := handler(c)

			assert.Equal(t, tt.wantRan, ran, "handler ran")
			if tt.wantErr == nil {
				require.NoError(t, err)
				assert.Equal(t, User{Sub: "auth0|1", Name: "Test Student"}, user)
				return
			}
			var apiErr *apierror.Error
			require.ErrorAs(t, err, &apiErr)
			assert.Equal(t, *tt.wantErr, *apiErr)
		})
	}
}

func TestUserFromEmptyContext(t *testing.T) {
	_, ok := UserFrom(t.Context())
	assert.False(t, ok)
}
