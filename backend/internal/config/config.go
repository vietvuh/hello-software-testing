// Package config reads and validates the backend settings from environment variables
// and the optional .env file.
package config

import (
	"errors"
	"fmt"
	"io/fs"
	"net/url"
	"os"
	"strconv"
	"strings"

	"github.com/joho/godotenv"
)

const (
	defaultPort = 8000
	defaultCORS = "http://localhost:5173"
	// defaultAppName is used when APP_NAME is unset, empty or blank (DEC-27).
	defaultAppName = "Hello Software Testing"
	maxPort        = 65535
	dotEnvFile     = ".env"
)

// Config holds the backend settings.
type Config struct {
	// Port is the TCP port the server listens on.
	Port int
	// AppName is the name used in the /hello welcome message. It is never empty: an unset,
	// empty or blank APP_NAME gives "Hello Software Testing".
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

// Load reads the configuration from the process environment, after adding the variables of
// .env in the working directory. A variable that is already set wins over the file, and a
// missing file is not an error (DEC-23).
func Load() (Config, error) {
	if err := loadDotEnv(dotEnvFile); err != nil {
		return Config{}, err
	}
	return FromEnv(os.LookupEnv)
}

func loadDotEnv(path string) error {
	err := godotenv.Load(path)

	var pathErr *fs.PathError
	switch {
	case err == nil, errors.Is(err, fs.ErrNotExist):
		return nil
	case errors.As(err, &pathErr):
		return fmt.Errorf("cannot read %s: %w", path, err)
	default:
		// The parser's message quotes the file, which may hold secrets, so it is not passed on.
		return fmt.Errorf("cannot parse %s: check that every line is KEY=value", path)
	}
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

	origins, err := parseOrigins(cors)
	if err != nil {
		return Config{}, err
	}

	appName := get(lookup, "APP_NAME")
	if appName == "" {
		appName = defaultAppName
	}

	return Config{
		Port:               port,
		AppName:            appName,
		CORSAllowedOrigins: origins,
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

// parseOrigins splits and checks CORS_ALLOWED_ORIGINS, so a bad value stops the start-up
// with a message instead of a panic in the CORS middleware.
func parseOrigins(raw string) ([]string, error) {
	origins := splitList(raw)
	if len(origins) == 0 {
		return nil, fmt.Errorf("invalid CORS_ALLOWED_ORIGINS %q: no origin in the list", raw)
	}
	for _, origin := range origins {
		if !isOrigin(origin) {
			return nil, fmt.Errorf("invalid CORS_ALLOWED_ORIGINS entry %q: "+
				"use scheme://host[:port], without wildcard, path or trailing slash", origin)
		}
	}
	return origins, nil
}

// isOrigin reports whether s is exactly scheme://host[:port], the form a browser sends in the
// Origin header. Wildcards are not allowed (DEC-26).
func isOrigin(s string) bool {
	u, err := url.Parse(s)
	return err == nil && u.Hostname() != "" && !strings.Contains(s, "*") &&
		strings.EqualFold(s, u.Scheme+"://"+u.Host)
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
