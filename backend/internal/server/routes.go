package server

import (
	"github.com/labstack/echo/v5"

	"github.com/vietvuh/hello-software-testing/backend/internal/handler"
)

// registerRoutes registers all routes in one place. The /backend/v0 group holds the public
// hello and health endpoints; the later greeting feature adds its route here.
func registerRoutes(e *echo.Echo, h *handler.Handlers) {
	v0 := e.Group("/backend/v0")
	v0.GET("/hello", h.Hello)
	v0.GET("/health", handler.Health)
}
