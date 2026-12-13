package auth

import (
	"context"
	"strings"

	"github.com/labstack/echo/v5"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
)

// Validator checks a raw token. The middleware knows nothing about the IdP.
type Validator interface {
	Validate(ctx context.Context, token string) (User, error)
}

// RequireJWT rejects a request without a valid bearer token.
func RequireJWT(v Validator) echo.MiddlewareFunc {
	return func(next echo.HandlerFunc) echo.HandlerFunc {
		return func(c *echo.Context) error {
			token, err := bearerToken(c.Request().Header.Get(echo.HeaderAuthorization))
			if err != nil {
				return err
			}
			user, err := v.Validate(c.Request().Context(), token)
			if err != nil {
				return apierror.IllegalToken() // the reason is never sent to the client
			}
			c.SetRequest(c.Request().WithContext(withUser(c.Request().Context(), user)))
			return next(c)
		}
	}
}

// bearerToken takes the token out of "Authorization: Bearer <token>".
func bearerToken(header string) (string, error) {
	scheme, token, _ := strings.Cut(strings.TrimSpace(header), " ")
	switch {
	case scheme == "": // no header, or an empty one
		return "", apierror.TokenRequired()
	case !strings.EqualFold(scheme, "Bearer"):
		return "", apierror.IllegalToken()
	}
	if token = strings.TrimSpace(token); token == "" {
		return "", apierror.TokenRequired()
	}
	return token, nil
}
