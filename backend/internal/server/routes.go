package server

import "github.com/labstack/echo/v5"

// registerRoutes registers all routes in one place. The /backend/v0 group is empty until
// TK-5 (health) and the later hello and greeting features add endpoints.
func registerRoutes(e *echo.Echo) {
	_ = e.Group("/backend/v0")
}
