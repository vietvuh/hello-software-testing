package handler

import (
	"net/http"

	"github.com/labstack/echo/v5"
)

type helloResponse struct {
	Message string `json:"message"`
}

// Hello returns the welcome message. GET /backend/v0/hello, public.
func (h *Handlers) Hello(c *echo.Context) error {
	return c.JSON(http.StatusOK, helloResponse{Message: "Welcome to " + h.appName})
}
