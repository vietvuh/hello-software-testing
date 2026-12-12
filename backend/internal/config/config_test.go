package config_test

import (
	"os"
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/vietvuh/hello-software-testing/backend/internal/config"
)

const defaultName = "Hello Software Testing"

func lookupFrom(env map[string]string) config.LookupFunc {
	return func(key string) (string, bool) {
		v, ok := env[key]
		return v, ok
	}
}

func TestFromEnv(t *testing.T) {
	tests := []struct {
		name    string
		env     map[string]string
		want    config.Config
		wantErr string
	}{
		{
			name: "defaults when nothing is set",
			env:  map[string]string{},
			want: config.Config{
				Port:               8000,
				AppName:            defaultName,
				CORSAllowedOrigins: []string{"http://localhost:5173"},
			},
		},
		{
			name: "all values set",
			env: map[string]string{
				"PORT":                 "9000",
				"APP_NAME":             "Hello Testing",
				"CORS_ALLOWED_ORIGINS": "http://a.test, http://b.test",
				"AUTH0_DOMAIN":         "t.eu.auth0.com",
				"AUTH0_AUDIENCE":       "https://api",
			},
			want: config.Config{
				Port:               9000,
				AppName:            "Hello Testing",
				CORSAllowedOrigins: []string{"http://a.test", "http://b.test"},
				Auth0Domain:        "t.eu.auth0.com",
				Auth0Audience:      "https://api",
			},
		},
		{
			name: "empty PORT and CORS use defaults",
			env:  map[string]string{"PORT": "", "CORS_ALLOWED_ORIGINS": "  "},
			want: config.Config{
				Port:               8000,
				AppName:            defaultName,
				CORSAllowedOrigins: []string{"http://localhost:5173"},
			},
		},
		{
			name: "lowest valid port",
			env:  map[string]string{"PORT": "1"},
			want: config.Config{Port: 1, AppName: defaultName, CORSAllowedOrigins: []string{"http://localhost:5173"}},
		},
		{
			name: "highest valid port",
			env:  map[string]string{"PORT": "65535"},
			want: config.Config{Port: 65535, AppName: defaultName, CORSAllowedOrigins: []string{"http://localhost:5173"}},
		},
		{
			name: "empty APP_NAME uses the default",
			env:  map[string]string{"APP_NAME": ""},
			want: config.Config{Port: 8000, AppName: defaultName, CORSAllowedOrigins: []string{"http://localhost:5173"}},
		},
		{
			name: "blank APP_NAME uses the default",
			env:  map[string]string{"APP_NAME": "   "},
			want: config.Config{Port: 8000, AppName: defaultName, CORSAllowedOrigins: []string{"http://localhost:5173"}},
		},
		{
			name: "APP_NAME is trimmed",
			env:  map[string]string{"APP_NAME": "  Demo  "},
			want: config.Config{Port: 8000, AppName: "Demo", CORSAllowedOrigins: []string{"http://localhost:5173"}},
		},
		{name: "non numeric port", env: map[string]string{"PORT": "abc"}, wantErr: `invalid PORT "abc"`},
		{name: "port zero", env: map[string]string{"PORT": "0"}, wantErr: `invalid PORT "0"`},
		{name: "port too high", env: map[string]string{"PORT": "65536"}, wantErr: `invalid PORT "65536"`},
		{name: "negative port", env: map[string]string{"PORT": "-1"}, wantErr: `invalid PORT "-1"`},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := config.FromEnv(lookupFrom(tt.env))
			if tt.wantErr != "" {
				require.Error(t, err)
				assert.Contains(t, err.Error(), tt.wantErr)
				return
			}
			require.NoError(t, err)
			assert.Equal(t, tt.want, got)
		})
	}
}

func TestLoadReadsProcessEnvironment(t *testing.T) {
	t.Setenv("PORT", "9100")

	got, err := config.Load()

	require.NoError(t, err)
	assert.Equal(t, 9100, got.Port)
}

// unsetForTest removes the variables for one test and restores them afterwards.
// Load sets variables from .env in the process, so each test must start clean.
func unsetForTest(t *testing.T, keys ...string) {
	t.Helper()
	for _, key := range keys {
		t.Setenv(key, "")
		require.NoError(t, os.Unsetenv(key))
	}
}

// inDirWithDotEnv runs the test from an empty directory, with .env holding content if given.
func inDirWithDotEnv(t *testing.T, content string) {
	t.Helper()
	t.Chdir(t.TempDir())
	if content != "" {
		require.NoError(t, os.WriteFile(".env", []byte(content), 0o600))
	}
}

func TestLoadDotEnv(t *testing.T) {
	const fileValue = "CORS_ALLOWED_ORIGINS=http://a.test\n"

	tests := []struct {
		name   string
		dotEnv string
		env    string // "" means unset
		want   []string
	}{
		{name: "TC-CORS-07 value from .env", dotEnv: fileValue, want: []string{"http://a.test"}},
		{name: "TC-CORS-07 environment wins over .env", dotEnv: fileValue, env: "http://b.test", want: []string{"http://b.test"}},
		{name: "TC-CORS-07 no .env uses the default", want: []string{"http://localhost:5173"}},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			unsetForTest(t, "PORT", "CORS_ALLOWED_ORIGINS")
			inDirWithDotEnv(t, tt.dotEnv)
			if tt.env != "" {
				t.Setenv("CORS_ALLOWED_ORIGINS", tt.env)
			}

			got, err := config.Load()

			require.NoError(t, err)
			assert.Equal(t, tt.want, got.CORSAllowedOrigins)
		})
	}
}

func TestLoadRejectsBrokenDotEnvWithoutLeakingIt(t *testing.T) {
	unsetForTest(t, "PORT", "CORS_ALLOWED_ORIGINS")
	inDirWithDotEnv(t, "not a valid line with s3cret\n")

	_, err := config.Load()

	require.Error(t, err, "TC-CORS-09 a broken .env stops the start-up")
	assert.Contains(t, err.Error(), ".env")
	assert.NotContains(t, err.Error(), "s3cret")
}

func TestFromEnvRejectsInvalidOrigins(t *testing.T) {
	tests := []struct {
		name  string
		value string
	}{
		{"missing scheme", "localhost:5173"},
		{"missing host", "http://"},
		{"trailing slash", "http://localhost:5173/"},
		{"path", "http://localhost:5173/app"},
		{"query", "http://localhost:5173?x=1"},
		{"fragment", "http://localhost:5173#x"},
		{"user info", "http://user@localhost:5173"},
		{"wildcard", "*"},
		{"wildcard host", "http://*.a.test"},
		{"one bad entry in a list", "http://a.test, b.test"},
		{"only separators", " , "},
		{"unparsable", "http://a b"},
	}

	for _, tt := range tests {
		t.Run("TC-CORS-08 "+tt.name, func(t *testing.T) {
			_, err := config.FromEnv(lookupFrom(map[string]string{"CORS_ALLOWED_ORIGINS": tt.value}))

			require.Error(t, err)
			assert.Contains(t, err.Error(), "CORS_ALLOWED_ORIGINS")
		})
	}
}
