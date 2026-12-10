package main

import (
	"bytes"
	"os"
	"path/filepath"
	"strings"
	"testing"
)

const (
	fixturePath = "testdata/fixture.yaml"
	goldenPath  = "testdata/fixture.golden.md"
)

func readFixture(t *testing.T) []byte {
	t.Helper()
	data, err := os.ReadFile(fixturePath)
	if err != nil {
		t.Fatal(err)
	}
	return data
}

func TestGenerateGolden(t *testing.T) {
	got, err := generate(readFixture(t))
	if err != nil {
		t.Fatalf("generate: %v", err)
	}
	want, err := os.ReadFile(goldenPath)
	if err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(got, want) {
		t.Errorf("output differs from %s.\n--- got ---\n%s\n--- want ---\n%s", goldenPath, got, want)
	}
}

func TestGenerateProperties(t *testing.T) {
	first, err := generate(readFixture(t))
	if err != nil {
		t.Fatal(err)
	}
	second, err := generate(readFixture(t))
	if err != nil {
		t.Fatal(err)
	}

	tests := []struct {
		name  string
		check func() bool
	}{
		{"two runs are byte-identical", func() bool { return bytes.Equal(first, second) }},
		{"no carriage returns", func() bool { return !bytes.Contains(first, []byte("\r")) }},
		{"generated-file notice at the start", func() bool {
			return strings.HasPrefix(string(first), "<!-- This file is generated from api/openapi.yaml")
		}},
		{"do-not-edit notice present", func() bool { return strings.Contains(string(first), "Do not edit it by hand") }},
		{"ends with a single newline", func() bool {
			return bytes.HasSuffix(first, []byte("\n")) && !bytes.HasSuffix(first, []byte("\n\n"))
		}},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if !tt.check() {
				t.Errorf("check failed for output:\n%s", first)
			}
		})
	}
}

func TestGenerateCRLFInputGivesLF(t *testing.T) {
	crlf := bytes.ReplaceAll(readFixture(t), []byte("\n"), []byte("\r\n"))
	got, err := generate(crlf)
	if err != nil {
		t.Fatal(err)
	}
	if bytes.Contains(got, []byte("\r")) {
		t.Error("output contains \\r")
	}
}

func TestGenerateErrors(t *testing.T) {
	const head = "openapi: 3.1.0\ninfo: {title: T, version: '1'}\n"
	tests := []struct {
		name    string
		spec    string
		wantErr string
	}{
		{
			name: "unresolved response ref",
			spec: head + `paths:
  /a:
    get:
      responses:
        "404":
          $ref: "#/components/responses/Missing"
`,
			wantErr: "unresolved $ref",
		},
		{
			name: "unresolved schema ref",
			spec: head + `paths:
  /a:
    get:
      responses:
        "200":
          description: ok
          content:
            application/json:
              schema:
                $ref: "#/components/schemas/Missing"
`,
			wantErr: "unresolved $ref",
		},
		{
			name: "non-local ref",
			spec: head + `paths:
  /a:
    get:
      responses:
        "404":
          $ref: "other.yaml#/NotFound"
`,
			wantErr: "unsupported $ref",
		},
		{
			name: "unsupported schema type",
			spec: head + `paths:
  /a:
    get:
      responses:
        "200":
          description: ok
          content:
            application/json:
              schema:
                type: integer
`,
			wantErr: "unsupported schema type",
		},
		{
			name: "unsupported schema construct",
			spec: head + `paths:
  /a:
    get:
      responses:
        "200":
          description: ok
          content:
            application/json:
              schema:
                oneOf:
                  - type: string
`,
			wantErr: "unsupported schema construct",
		},
		{
			name:    "invalid yaml",
			spec:    "paths: [unclosed",
			wantErr: "parse yaml",
		},
	}
	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got, err := generate([]byte(tt.spec))
			if err == nil {
				t.Fatalf("expected error containing %q, got output:\n%s", tt.wantErr, got)
			}
			if !strings.Contains(err.Error(), tt.wantErr) {
				t.Errorf("error = %q, want it to contain %q", err, tt.wantErr)
			}
		})
	}
}

func TestRunWritesFileAndStdout(t *testing.T) {
	out := filepath.Join(t.TempDir(), "README.md")
	if err := run([]string{"-in", fixturePath, "-out", out}, nil); err != nil {
		t.Fatal(err)
	}
	fromFile, err := os.ReadFile(out) //nolint:gosec // temp path from the test
	if err != nil {
		t.Fatal(err)
	}
	var buf bytes.Buffer
	if err := run([]string{"-in", fixturePath, "-out", "-"}, &buf); err != nil {
		t.Fatal(err)
	}
	if !bytes.Equal(fromFile, buf.Bytes()) {
		t.Error("file output and stdout output differ")
	}
}
