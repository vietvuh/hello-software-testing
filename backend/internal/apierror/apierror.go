// Package apierror holds the shared {"error-code","error-message"} response body and its
// codes. Every error response of the backend is built from this package.
// It must not import Echo.
package apierror

import "net/http"

// Error codes returned in the "error-code" field.
const (
	CodeNotFound      = "ERR_NOT_FOUND"
	CodeIllegalToken  = "ERR_ILLEGAL_TOKEN"  //nolint:gosec // G101 false positive: public error-code string, not a credential
	CodeTokenRequired = "ERR_TOKEN_REQUIRED" //nolint:gosec // G101 false positive: public error-code string, not a credential
	CodeInternal      = "ERR_INTERNAL"
)

// Error is the JSON error body plus the HTTP status it is sent with.
type Error struct {
	Status  int    `json:"-"`
	Code    string `json:"error-code"`
	Message string `json:"error-message"`
}

// Error implements the error interface.
func (e *Error) Error() string {
	return e.Code + ": " + e.Message
}

// StatusCode returns the HTTP status for this error.
func (e *Error) StatusCode() int {
	return e.Status
}

// NotFound is returned for unknown paths and unsupported methods under /backend/*.
func NotFound() *Error {
	return &Error{Status: http.StatusNotFound, Code: CodeNotFound, Message: "Page not Found"}
}

// IllegalToken is returned when a bearer token fails verification.
func IllegalToken() *Error {
	return &Error{Status: http.StatusUnauthorized, Code: CodeIllegalToken, Message: "Token is illegal"}
}

// TokenRequired is returned when no bearer token is sent.
func TokenRequired() *Error {
	return &Error{Status: http.StatusUnauthorized, Code: CodeTokenRequired, Message: "Token is missing"}
}

// Internal is returned for unexpected server errors.
func Internal() *Error {
	return &Error{Status: http.StatusInternalServerError, Code: CodeInternal, Message: "Internal server error"}
}
