package main

import (
	"os"
	"reflect"
	"sort"
	"strings"
	"testing"

	"go.yaml.in/yaml/v3"
)

// Contract tests: the real api/openapi.yaml must match .kiro/steering/product.md exactly.

type contractNode = map[string]any

func contractLoad(t *testing.T) contractNode {
	t.Helper()
	raw, err := os.ReadFile("../../api/openapi.yaml")
	if err != nil {
		t.Fatalf("read spec: %v", err)
	}
	var doc contractNode
	if err := yaml.Unmarshal(raw, &doc); err != nil {
		t.Fatalf("parse spec: %v", err)
	}
	return doc
}

// contractGet walks nested maps by key.
func contractGet(t *testing.T, n any, keys ...string) any {
	t.Helper()
	for _, k := range keys {
		m, ok := n.(contractNode)
		if !ok {
			t.Fatalf("cannot descend into %q: not a map", k)
		}
		if n, ok = m[k]; !ok {
			t.Fatalf("missing key %q", k)
		}
	}
	return n
}

// contractResolve follows a local $ref such as #/components/responses/NotFound.
func contractResolve(t *testing.T, doc contractNode, n any) any {
	t.Helper()
	m, ok := n.(contractNode)
	if !ok {
		return n
	}
	ref, ok := m["$ref"].(string)
	if !ok {
		return n
	}
	path := strings.Split(strings.TrimPrefix(ref, "#/"), "/")
	return contractResolve(t, doc, contractGet(t, doc, path...))
}

func contractKeys(m contractNode) []string {
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

func contractOperation(t *testing.T, doc contractNode, path string) contractNode {
	t.Helper()
	return contractGet(t, doc, "paths", path, "get").(contractNode)
}

// contractMediaType returns the application/json media type of a response.
func contractMediaType(t *testing.T, doc contractNode, op contractNode, status string) contractNode {
	t.Helper()
	resp := contractResolve(t, doc, contractGet(t, op, "responses", status))
	return contractGet(t, resp, "content", "application/json").(contractNode)
}

func TestContractPathsAndMethods(t *testing.T) { // Req 6.1
	doc := contractLoad(t)
	paths := contractGet(t, doc, "paths").(contractNode)
	want := []string{"/backend/v0/greeting", "/backend/v0/health", "/backend/v0/hello"}
	if got := contractKeys(paths); !reflect.DeepEqual(got, want) {
		t.Fatalf("paths = %v, want %v", got, want)
	}
	for p, item := range paths {
		if got := contractKeys(item.(contractNode)); !reflect.DeepEqual(got, []string{"get"}) {
			t.Errorf("%s methods = %v, want [get]", p, got)
		}
	}
}

func TestContractStatusCodes(t *testing.T) { // Req 6.3
	doc := contractLoad(t)
	want := map[string][]string{
		"/backend/v0/hello":    {"200", "404"},
		"/backend/v0/health":   {"200", "404"},
		"/backend/v0/greeting": {"200", "401", "404"},
	}
	for p, codes := range want {
		op := contractOperation(t, doc, p)
		got := contractKeys(contractGet(t, op, "responses").(contractNode))
		if !reflect.DeepEqual(got, codes) {
			t.Errorf("%s statuses = %v, want %v", p, got, codes)
		}
	}
}

func TestContractSuccessBodies(t *testing.T) { // Req 6.2, 6.3
	doc := contractLoad(t)
	tests := []struct {
		path    string
		field   string
		example any
	}{
		{"/backend/v0/hello", "message", "Welcome to Hello Software Testing"},
		{"/backend/v0/greeting", "message", "Hello Jane Doe"},
		{"/backend/v0/health", "status", "UP"},
	}
	for _, tc := range tests {
		t.Run(tc.path, func(t *testing.T) {
			mt := contractMediaType(t, doc, contractOperation(t, doc, tc.path), "200")
			ex := contractGet(t, mt, "example").(contractNode)
			if !reflect.DeepEqual(contractKeys(ex), []string{tc.field}) || ex[tc.field] != tc.example {
				t.Errorf("example = %v, want {%s: %v}", ex, tc.field, tc.example)
			}
			schema := contractResolve(t, doc, contractGet(t, mt, "schema"))
			props := contractGet(t, schema, "properties").(contractNode)
			if !reflect.DeepEqual(contractKeys(props), []string{tc.field}) {
				t.Errorf("schema properties = %v, want [%s]", contractKeys(props), tc.field)
			}
		})
	}
}

func TestContractErrorSchema(t *testing.T) { // Req 6.2, 5.1
	doc := contractLoad(t)
	schema := contractGet(t, doc, "components", "schemas", "Error")
	props := contractGet(t, schema, "properties").(contractNode)
	if got := contractKeys(props); !reflect.DeepEqual(got, []string{"error-code", "error-message"}) {
		t.Fatalf("Error properties = %v", got)
	}
	var codes []string
	for _, c := range contractGet(t, props, "error-code", "enum").([]any) {
		codes = append(codes, c.(string))
	}
	sort.Strings(codes)
	want := []string{"ERR_ILLEGAL_TOKEN", "ERR_NOT_FOUND", "ERR_TOKEN_REQUIRED"}
	if !reflect.DeepEqual(codes, want) {
		t.Errorf("error codes = %v, want %v", codes, want)
	}
}

func TestContractNotFoundResponse(t *testing.T) { // Req 5.2, 5.3, 6.3
	doc := contractLoad(t)
	resp := contractGet(t, doc, "components", "responses", "NotFound")
	ex := contractGet(t, resp, "content", "application/json", "example").(contractNode)
	want := contractNode{"error-code": "ERR_NOT_FOUND", "error-message": "Page not Found"}
	if !reflect.DeepEqual(ex, want) {
		t.Errorf("NotFound example = %v, want %v", ex, want)
	}
	for _, p := range []string{"/backend/v0/hello", "/backend/v0/greeting", "/backend/v0/health"} {
		ref := contractGet(t, contractOperation(t, doc, p), "responses", "404", "$ref")
		if ref != "#/components/responses/NotFound" {
			t.Errorf("%s 404 ref = %v", p, ref)
		}
	}
}

func TestContractGreeting401Examples(t *testing.T) { // Req 4.5
	doc := contractLoad(t)
	mt := contractMediaType(t, doc, contractOperation(t, doc, "/backend/v0/greeting"), "401")
	examples := contractGet(t, mt, "examples").(contractNode)
	want := map[string]contractNode{
		"tokenRequired": {"error-code": "ERR_TOKEN_REQUIRED", "error-message": "Token is missing"},
		"illegalToken":  {"error-code": "ERR_ILLEGAL_TOKEN", "error-message": "Token is illegal"},
	}
	if len(examples) != len(want) {
		t.Errorf("got examples %v, want %d", contractKeys(examples), len(want))
	}
	for name, v := range want {
		got := contractGet(t, examples, name, "value").(contractNode)
		if !reflect.DeepEqual(got, v) {
			t.Errorf("example %s = %v, want %v", name, got, v)
		}
	}
}

func TestContractSecurityOnlyOnGreeting(t *testing.T) { // Req 6.5, 4.1, 4.2
	doc := contractLoad(t)
	if _, ok := doc["security"]; ok {
		t.Error("top-level security must not be set")
	}
	for p := range contractGet(t, doc, "paths").(contractNode) {
		_, has := contractOperation(t, doc, p)["security"]
		if want := p == "/backend/v0/greeting"; has != want {
			t.Errorf("%s has security = %v, want %v", p, has, want)
		}
	}
	sec := contractGet(t, contractOperation(t, doc, "/backend/v0/greeting"), "security").([]any)
	if len(sec) != 1 {
		t.Fatalf("greeting security = %v", sec)
	}
	if _, ok := sec[0].(contractNode)["bearerAuth"]; !ok {
		t.Errorf("greeting security = %v, want bearerAuth", sec)
	}
	scheme := contractGet(t, doc, "components", "securitySchemes", "bearerAuth").(contractNode)
	want := contractNode{"type": "http", "scheme": "bearer", "bearerFormat": "JWT"}
	if !reflect.DeepEqual(scheme, want) {
		t.Errorf("bearerAuth = %v, want %v", scheme, want)
	}
}

func TestContractEveryResponseHasExample(t *testing.T) { // Req 6.4
	doc := contractLoad(t)
	for p := range contractGet(t, doc, "paths").(contractNode) {
		op := contractOperation(t, doc, p)
		for status := range contractGet(t, op, "responses").(contractNode) {
			mt := contractMediaType(t, doc, op, status)
			_, hasExample := mt["example"]
			_, hasExamples := mt["examples"]
			if !hasExample && !hasExamples {
				t.Errorf("%s %s has no example", p, status)
			}
		}
	}
}
