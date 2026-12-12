package server

import (
	"math/rand"
	"net/http"
	"reflect"
	"strings"
	"testing"
	"testing/quick"

	"github.com/stretchr/testify/require"

	"github.com/vietvuh/hello-software-testing/backend/internal/apierror"
)

// unmatchedRequest is a method and a Backend_Path that match no registered route.
type unmatchedRequest struct {
	Method string
	Path   string
}

const pathSuffixChars = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-_/"

var propertyMethods = []string{
	http.MethodGet, http.MethodHead, http.MethodPost, http.MethodPut,
	http.MethodPatch, http.MethodDelete, http.MethodOptions,
}

// isRegisteredPair reports whether the method and path hit a route of the server:
// the test routes under /backend/v0/test/ and the public endpoints (GET only).
func isRegisteredPair(method, path string) bool {
	if strings.HasPrefix(path, "/backend/v0/test/") {
		return true
	}
	if method == http.MethodGet || method == http.MethodHead {
		switch path {
		case "/backend/v0/health", "/backend/v0/hello", "/backend/v0/greeting":
			return true
		}
	}
	return false
}

// Generate implements quick.Generator: a safe path suffix under /backend/ plus a method,
// regenerated until the pair is not a registered route.
func (unmatchedRequest) Generate(r *rand.Rand, _ int) reflect.Value {
	for {
		n := r.Intn(30)
		b := make([]byte, n)
		for i := range b {
			b[i] = pathSuffixChars[r.Intn(len(pathSuffixChars))]
		}
		req := unmatchedRequest{
			Method: propertyMethods[r.Intn(len(propertyMethods))],
			Path:   "/backend/" + string(b),
		}
		if !isRegisteredPair(req.Method, req.Path) {
			return reflect.ValueOf(req)
		}
	}
}

// Feature: tk-4-error-model-not-found, Property 2: Unmatched requests under /backend return ERR_NOT_FOUND
//
// Validates: Requirements 2.1, 2.5, 2.6, 2.7
func TestPropertyUnmatchedBackendIsNotFound(t *testing.T) {
	e, _ := newCaptureServer(t)

	property := func(req unmatchedRequest) bool {
		rec := serve(e, req.Method, req.Path, nil)
		if req.Method == http.MethodHead {
			// HEAD responses carry no body; check status and headers only.
			return rec.Code == http.StatusNotFound &&
				len(rec.Header().Values("Allow")) == 0 &&
				strings.Contains(rec.Header().Get("Content-Type"), "application/json")
		}
		assertErrorResponse(t, rec, apierror.NotFound())
		return !t.Failed()
	}

	require.NoError(t, quick.Check(property, &quick.Config{MaxCount: 100}))
}
