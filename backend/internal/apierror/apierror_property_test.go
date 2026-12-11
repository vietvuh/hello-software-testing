package apierror

import (
	"encoding/json"
	"testing"
	"testing/quick"
)

// Feature: tk-4-error-model-not-found, Property 1: Error body shape and round trip
//
// Validates: Requirements 1.2, 1.5
func TestProperty_ErrorBodyShapeAndRoundTrip(t *testing.T) {
	property := func(status int, code, message string) bool {
		body, err := json.Marshal(&Error{Status: status, Code: code, Message: message})
		if err != nil {
			return false
		}

		// Exactly the keys error-code and error-message (status is never serialised).
		var raw map[string]json.RawMessage
		if err := json.Unmarshal(body, &raw); err != nil {
			return false
		}
		if len(raw) != 2 {
			return false
		}
		if _, ok := raw["error-code"]; !ok {
			return false
		}
		if _, ok := raw["error-message"]; !ok {
			return false
		}

		// Round trip returns the same code and message.
		var got Error
		if err := json.Unmarshal(body, &got); err != nil {
			return false
		}
		return got.Code == code && got.Message == message
	}

	if err := quick.Check(property, &quick.Config{MaxCount: 100}); err != nil {
		t.Error(err)
	}
}
