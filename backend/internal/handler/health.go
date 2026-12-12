// Package handler holds the HTTP handlers, one file per endpoint. Health is the pattern
// for the later handlers (hello, greeting): a function with the Echo handler signature
// that returns a typed JSON response.
package handler

import (
	"net/http"

	"github.com/labstack/echo/v5"
)

const statusUp = "UP"

type healthResponse struct {
	Status string `json:"status"`
}

// Health reports that the service is up. GET /backend/v0/health, public.
func Health(c *echo.Context) error {
	return c.JSON(http.StatusOK, healthResponse{Status: statusUp})
}
