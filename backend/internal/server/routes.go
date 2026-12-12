package server

import (
	"github.com/labstack/echo/v5"

	"github.com/vietvuh/hello-software-testing/backend/internal/handler"
)

// registerRoutes registers all routes in one place. A private route is a public one plus
// requireJWT. The middleware goes on the route, never on the group: Echo adds catch-all routes
// to a group with middleware, so unknown paths would answer 401 instead of 404.
func registerRoutes(e *echo.Echo, h *handler.Handlers, requireJWT echo.MiddlewareFunc) {
	v0 := e.Group("/backend/v0")

	// Public.
	v0.GET("/hello", h.Hello)
	v0.GET("/health", handler.Health)

	// Private: needs a valid Auth0 access token.
	v0.GET("/greeting", h.Greeting, requireJWT)
}
