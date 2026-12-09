// Package config reads and validates the backend settings from environment variables.
package config

import (
	"fmt"
	"os"
	"strconv"
	"strings"
)

const (
	defaultPort = 8000
	defaultCORS = "http://localhost:3000"
	maxPort     = 65535
)

// Config holds the backend settings.
type Config struct {
	// Port is the TCP port the server listens on.
	Port int
	// AppName is the name used in the /hello welcome message.
	AppName string
	// CORSAllowedOrigins lists the origins allowed to call the API.
	CORSAllowedOrigins []string
	// Auth0Domain is the Auth0 tenant domain; issuer and JWKS URL derive from it.
	Auth0Domain string
	// Auth0Audience is the API identifier access tokens must be issued for.
	Auth0Audience string
}

// LookupFunc looks up an environment variable, like os.LookupEnv.
type LookupFunc func(key string) (string, bool)

// Load reads the configuration from the process environment.
func Load() (Config, error) {
	return FromEnv(os.LookupEnv)
}

// FromEnv reads the configuration using lookup, so tests can inject values.
func FromEnv(lookup LookupFunc) (Config, error) {
	port, err := parsePort(get(lookup, "PORT"))
	if err != nil {
		return Config{}, err
	}

	cors := get(lookup, "CORS_ALLOWED_ORIGINS")
	if cors == "" {
		cors = defaultCORS
	}

	return Config{
		Port:               port,
		AppName:            get(lookup, "APP_NAME"),
		CORSAllowedOrigins: splitList(cors),
		Auth0Domain:        get(lookup, "AUTH0_DOMAIN"),
		Auth0Audience:      get(lookup, "AUTH0_AUDIENCE"),
	}, nil
}

// get returns the trimmed value of key, or "" when it is unset.
func get(lookup LookupFunc, key string) string {
	v, _ := lookup(key)
	return strings.TrimSpace(v)
}

func parsePort(raw string) (int, error) {
	if raw == "" {
		return defaultPort, nil
	}
	port, err := strconv.Atoi(raw)
	if err != nil || port < 1 || port > maxPort {
		return 0, fmt.Errorf("invalid PORT %q: must be an integer between 1 and %d", raw, maxPort)
	}
	return port, nil
}

// splitList splits a comma separated list, dropping blanks and surrounding spaces.
func splitList(s string) []string {
	var out []string
	for _, part := range strings.Split(s, ",") {
		if p := strings.TrimSpace(part); p != "" {
			out = append(out, p)
		}
	}
	return out
}
