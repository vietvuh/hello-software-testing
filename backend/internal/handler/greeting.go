package handler

import (
	"net/http"

	"github.com/labstack/echo/v5"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
	"github.com/vietvuh/hello-software-testing/backend/internal/auth"
)

type greetingResponse struct {
	Message string `json:"message"`
}

// Greeting answers a signed-in user. GET /backend/v0/greeting, private.
func (h *Handlers) Greeting(c *echo.Context) error {
	user, ok := auth.UserFrom(c.Request().Context())
	if !ok {
		return apierror.Internal() // the route was registered without the JWT middleware
	}
	return c.JSON(http.StatusOK, greetingResponse{Message: "Hello " + user.Name})
}
