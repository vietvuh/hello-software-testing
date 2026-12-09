package config_test

import (
	"testing"

	"github.com/stretchr/testify/assert"
	"github.com/stretchr/testify/require"

	"github.com/vietvuh/hello-software-testing/backend/internal/config"
)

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
				CORSAllowedOrigins: []string{"http://localhost:3000"},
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
				CORSAllowedOrigins: []string{"http://localhost:3000"},
			},
		},
		{
			name: "lowest valid port",
			env:  map[string]string{"PORT": "1"},
			want: config.Config{Port: 1, CORSAllowedOrigins: []string{"http://localhost:3000"}},
		},
		{
			name: "highest valid port",
			env:  map[string]string{"PORT": "65535"},
			want: config.Config{Port: 65535, CORSAllowedOrigins: []string{"http://localhost:3000"}},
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
