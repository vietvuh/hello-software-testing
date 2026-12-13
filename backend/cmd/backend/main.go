// Package main is the backend entrypoint: it loads the configuration, builds the
// server and runs it until SIGINT or SIGTERM, then shuts down gracefully.
package main

import (
	"context"
	"fmt"
	"log/slog"
	"net"
	"os"
	"os/signal"
	"strconv"
	"syscall"
	"time"

	"github.com/labstack/echo/v5"

	"github.com/vietvuh/hello-software-testing/backend/internal/auth"
	"github.com/vietvuh/hello-software-testing/backend/internal/config"
	"github.com/vietvuh/hello-software-testing/backend/internal/handler"
	"github.com/vietvuh/hello-software-testing/backend/internal/server"
)

// shutdownTimeout is how long in-flight requests get to finish after a signal.
const shutdownTimeout = 10 * time.Second

func main() {
	if err := run(); err != nil {
		fmt.Fprintln(os.Stderr, "backend:", err)
		os.Exit(1)
	}
}

func run() error {
	logger := slog.New(slog.NewJSONHandler(os.Stdout, nil))

	cfg, err := config.Load()
	if err != nil {
		return fmt.Errorf("invalid configuration: %w", err)
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	// No network call here: the signing keys are fetched when the first token arrives.
	validator := auth.NewAuth0Validator(cfg.Auth0Domain, cfg.Auth0Audience, logger)
	e := server.New(handler.New(cfg.AppName), auth.RequireJWT(validator), cfg.CORSAllowedOrigins, logger)
	sc := echo.StartConfig{
		Address:         ":" + strconv.Itoa(cfg.Port),
		HideBanner:      true,
		HidePort:        true,
		GracefulTimeout: shutdownTimeout,
		OnShutdownError: func(err error) {
			logger.Error("graceful shutdown failed", "error", err)
		},
		ListenerAddrFunc: func(addr net.Addr) {
			logger.Info("server listening", "addr", addr.String())
		},
	}
	if err := sc.Start(ctx, e); err != nil {
		return fmt.Errorf("server: %w", err)
	}
	logger.Info("server stopped")
	return nil
}
