package server

import (
	"github.com/labstack/echo/v5"

	"github.com/vietvuh/hello-software-testing/backend/internal/handler"
)

// registerRoutes registers all routes in one place. The /backend/v0 group holds the public
// health endpoint; the later hello and greeting features add their routes here.
func registerRoutes(e *echo.Echo) {
	v0 := e.Group("/backend/v0")
	v0.GET("/health", handler.Health)
}
