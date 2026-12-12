package server

import (
	"encoding/json"
	"math/rand"
	"net/http"
	"reflect"
	"strings"
	"testing"
	"testing/quick"

	"github.com/stretchr/testify/require"
)

const outsidePathChars = "abcdefghijklmnopqrstuvwxyz0123456789-_/"

// genOutsidePath builds a URL-safe path that is not "/backend" and does not start with
// "/backend/". Some paths deliberately start with "/backend" plus extra characters.
func genOutsidePath(r *rand.Rand) string {
	var sb strings.Builder
	sb.WriteByte('/')
	if r.Intn(3) == 0 {
		sb.WriteString("backend")
		// At least one non-slash character so the path is not "/backend" or "/backend/...".
		sb.WriteByte("abcdefghijklmnopqrstuvwxyz0123456789-_"[r.Intn(38)])
	}
	for n := r.Intn(20); n > 0; n-- {
		sb.WriteByte(outsidePathChars[r.Intn(len(outsidePathChars))])
	}
	return sb.String()
}

func isOutsideBackend(p string) bool {
	return p != "/backend" && !strings.HasPrefix(p, "/backend/")
}

// Feature: tk-4-error-model-not-found, Property 5: Paths outside /backend keep the default 404
// Validates: Requirements 6.1, 6.2
func TestPropertyOutsideBackendDefault404(t *testing.T) {
	// New registers no routes outside /backend, so every generated path is unmatched.
	e, _ := newCaptureServer(t)

	prop := func(path string) bool {
		if !isOutsideBackend(path) {
			return false
		}
		rec := serve(e, http.MethodGet, path, nil)
		if rec.Code != http.StatusNotFound {
			return false
		}
		var body map[string]any
		if err := json.Unmarshal(rec.Body.Bytes(), &body); err != nil {
			// A non-JSON body cannot carry an error-code field.
			return true
		}
		_, has := body["error-code"]
		return !has
	}

	cfg := &quick.Config{
		MaxCount: 100,
		Values: func(args []reflect.Value, r *rand.Rand) {
			args[0] = reflect.ValueOf(genOutsidePath(r))
		},
	}
	require.NoError(t, quick.Check(prop, cfg))
}
