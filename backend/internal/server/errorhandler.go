package server

import (
	"errors"
	"log/slog"
	"net/http"
	"strings"

	"github.com/labstack/echo/v5"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
)

// newErrorHandler returns the HTTPErrorHandler installed by New.
//
// Rules, in order: committed response is left alone; an *apierror.Error is rendered as
// carried; paths outside /backend use Echo's default handler; Echo 404 and 405 become
// ERR_NOT_FOUND; anything else is logged and becomes ERR_INTERNAL.
func newErrorHandler(logger *slog.Logger) echo.HTTPErrorHandler {
	return func(c *echo.Context, err error) {
		if r, _ := echo.UnwrapResponse(c.Response()); r != nil && r.Committed {
			return
		}

		var apiErr *apierror.Error
		if errors.As(err, &apiErr) {
			writeError(c, logger, apiErr)
			return
		}

		if !isBackendPath(c.Request().URL.Path) {
			echo.DefaultHTTPErrorHandler(false)(c, err)
			return
		}

		switch echo.StatusCode(err) {
		case http.StatusNotFound, http.StatusMethodNotAllowed:
			writeError(c, logger, apierror.NotFound())
			return
		}

		// Log method, path, request ID and error text only; never headers.
		logger.LogAttrs(c.Request().Context(), slog.LevelError, "unhandled error",
			slog.String("error", err.Error()),
			slog.String("method", c.Request().Method),
			slog.String("path", c.Request().URL.Path),
			slog.String("request_id", requestID(c)),
		)
		writeError(c, logger, apierror.Internal())
	}
}

// writeError sends e as the JSON Error_Body. Echo's Allow header (set on 405) is removed.
func writeError(c *echo.Context, logger *slog.Logger, e *apierror.Error) {
	c.Response().Header().Del(echo.HeaderAllow)
	if err := c.JSON(e.Status, e); err != nil {
		logger.LogAttrs(c.Request().Context(), slog.LevelError, "write error response failed",
			slog.String("error", err.Error()),
			slog.String("method", c.Request().Method),
			slog.String("path", c.Request().URL.Path),
			slog.String("request_id", requestID(c)),
		)
	}
}

func requestID(c *echo.Context) string {
	if id := c.Response().Header().Get(echo.HeaderXRequestID); id != "" {
		return id
	}
	return c.Request().Header.Get(echo.HeaderXRequestID)
}

// isBackendPath reports whether p is /backend or lies under /backend/.
func isBackendPath(p string) bool {
	return p == "/backend" || strings.HasPrefix(p, "/backend/")
}
