// Command apidocs generates Markdown documentation from the OpenAPI spec.
//
// Usage: go run ./cmd/apidocs -in api/openapi.yaml -out api/README.md
// Use -out - to write to stdout.
package main

import (
	"bytes"
	"encoding/json"
	"errors"
	"flag"
	"fmt"
	"io"
	"os"
	"sort"
	"strings"
	"text/template"

	"go.yaml.in/yaml/v3"
)

const (
	refSchemas   = "#/components/schemas/"
	refResponses = "#/components/responses/"
)

// Doc is the subset of OpenAPI that the generator understands.
type Doc struct {
	Info       Info                             `yaml:"info"`
	Servers    []Server                         `yaml:"servers"`
	Paths      map[string]map[string]*Operation `yaml:"paths"`
	Components Components                       `yaml:"components"`
}

// Info is the OpenAPI info block.
type Info struct {
	Title       string `yaml:"title"`
	Version     string `yaml:"version"`
	Description string `yaml:"description"`
}

// Server is one entry of the servers list.
type Server struct {
	URL string `yaml:"url"`
}

// Components holds the reusable parts of the spec.
type Components struct {
	SecuritySchemes map[string]SecurityScheme `yaml:"securitySchemes"`
	Schemas         map[string]*Schema        `yaml:"schemas"`
	Responses       map[string]*Response      `yaml:"responses"`
}

// SecurityScheme describes an authentication scheme.
type SecurityScheme struct {
	Type         string `yaml:"type"`
	Scheme       string `yaml:"scheme"`
	BearerFormat string `yaml:"bearerFormat"`
}

// Operation is one HTTP operation.
type Operation struct {
	OperationID string                `yaml:"operationId"`
	Summary     string                `yaml:"summary"`
	Description string                `yaml:"description"`
	Tags        []string              `yaml:"tags"`
	Security    []map[string][]string `yaml:"security"`
	Parameters  []Parameter           `yaml:"parameters"`
	Responses   map[string]*Response  `yaml:"responses"`
}

// Parameter is an inline operation parameter.
type Parameter struct {
	Ref         string  `yaml:"$ref"`
	Name        string  `yaml:"name"`
	In          string  `yaml:"in"`
	Required    bool    `yaml:"required"`
	Description string  `yaml:"description"`
	Schema      *Schema `yaml:"schema"`
}

// Response is a response object or a reference to one.
type Response struct {
	Ref         string               `yaml:"$ref"`
	Description string               `yaml:"description"`
	Content     map[string]MediaType `yaml:"content"`
}

// MediaType holds a schema and its examples.
type MediaType struct {
	Schema   *Schema            `yaml:"schema"`
	Example  any                `yaml:"example"`
	Examples map[string]Example `yaml:"examples"`
}

// Example is a named example.
type Example struct {
	Summary string `yaml:"summary"`
	Value   any    `yaml:"value"`
}

// Schema supports object, string and enum schemas only. The fields for
// unsupported constructs exist so that they can be detected and rejected.
type Schema struct {
	Ref         string             `yaml:"$ref"`
	Type        string             `yaml:"type"`
	Description string             `yaml:"description"`
	Required    []string           `yaml:"required"`
	Properties  map[string]*Schema `yaml:"properties"`
	Enum        []string           `yaml:"enum"`
	Items       any                `yaml:"items"`
	AllOf       []any              `yaml:"allOf"`
	OneOf       []any              `yaml:"oneOf"`
	AnyOf       []any              `yaml:"anyOf"`
}

// View models used by the template.

type page struct {
	Title, Version, Description string
	Servers                     []string
	Schemes                     []string
	Operations                  []opView
	ErrorSchema                 *schemaView
	ErrorCodes                  []errorCodeView
}

type opView struct {
	Method, Path, Summary, Description, Auth string
	Params                                   []paramView
	Responses                                []respView
}

type paramView struct {
	Name, In, Type, Required, Description string
}

type respView struct {
	Status, Description, Schema string
	Examples                    []exampleView
}

type exampleView struct {
	Name, Summary, JSON string
}

type schemaView struct {
	Name, Description string
	Fields            []fieldView
}

type fieldView struct {
	Name, Type, Required, Description string
	Enum                              []string
}

type errorCodeView struct {
	Code, Status, Message string
}

func main() {
	if err := run(os.Args[1:], os.Stdout); err != nil {
		fmt.Fprintln(os.Stderr, "apidocs:", err)
		os.Exit(1)
	}
}

func run(args []string, stdout io.Writer) error {
	fs := flag.NewFlagSet("apidocs", flag.ContinueOnError)
	in := fs.String("in", "api/openapi.yaml", "OpenAPI spec to read")
	out := fs.String("out", "api/README.md", "Markdown file to write, or - for stdout")
	if err := fs.Parse(args); err != nil {
		return err
	}
	data, err := os.ReadFile(*in) //nolint:gosec // path comes from a developer flag
	if err != nil {
		return fmt.Errorf("read spec: %w", err)
	}
	md, err := generate(data)
	if err != nil {
		return fmt.Errorf("%s: %w", *in, err)
	}
	if *out == "-" {
		_, err = stdout.Write(md)
		return err
	}
	return os.WriteFile(*out, md, 0o600)
}

// generate converts OpenAPI YAML into Markdown.
func generate(spec []byte) ([]byte, error) {
	var doc Doc
	if err := yaml.Unmarshal(spec, &doc); err != nil {
		return nil, fmt.Errorf("parse yaml: %w", err)
	}
	p, err := buildPage(&doc)
	if err != nil {
		return nil, err
	}
	var buf bytes.Buffer
	if err := tmpl.Execute(&buf, p); err != nil {
		return nil, fmt.Errorf("render: %w", err)
	}
	out := strings.ReplaceAll(buf.String(), "\r", "")
	out = strings.TrimRight(out, "\n") + "\n"
	return []byte(out), nil
}

func buildPage(doc *Doc) (*page, error) {
	p := &page{
		Title:       doc.Info.Title,
		Version:     doc.Info.Version,
		Description: strings.TrimSpace(doc.Info.Description),
	}
	for _, s := range doc.Servers {
		p.Servers = append(p.Servers, s.URL)
	}
	for _, name := range sortedKeys(doc.Components.SecuritySchemes) {
		s := doc.Components.SecuritySchemes[name]
		p.Schemes = append(p.Schemes, fmt.Sprintf("`%s`: %s %s, format %s", name, s.Type, s.Scheme, s.BearerFormat))
	}
	for _, path := range sortedKeys(doc.Paths) {
		methods := doc.Paths[path]
		for _, method := range sortedKeys(methods) {
			op, err := buildOp(doc, path, method, methods[method])
			if err != nil {
				return nil, err
			}
			p.Operations = append(p.Operations, op)
		}
	}
	if s, ok := doc.Components.Schemas["Error"]; ok {
		sv, err := buildSchema(doc, "Error", s)
		if err != nil {
			return nil, err
		}
		p.ErrorSchema = sv
	}
	codes, err := collectErrorCodes(doc)
	if err != nil {
		return nil, err
	}
	p.ErrorCodes = codes
	return p, nil
}

func buildOp(doc *Doc, path, method string, op *Operation) (opView, error) {
	where := strings.ToUpper(method) + " " + path
	if op == nil {
		return opView{}, fmt.Errorf("%s: empty operation", where)
	}
	v := opView{
		Method:      strings.ToUpper(method),
		Path:        path,
		Summary:     op.Summary,
		Description: strings.TrimSpace(op.Description),
		Auth:        "None (public)",
	}
	if len(op.Security) > 0 {
		var names []string
		for _, req := range op.Security {
			names = append(names, sortedKeys(req)...)
		}
		v.Auth = "Required: `" + strings.Join(names, "`, `") + "` (`Authorization: Bearer <token>`)"
	}
	for _, prm := range op.Parameters {
		if prm.Ref != "" {
			return v, fmt.Errorf("%s: parameter $ref %q is not supported", where, prm.Ref)
		}
		typ, err := schemaType(doc, prm.Schema, where+" parameter "+prm.Name)
		if err != nil {
			return v, err
		}
		v.Params = append(v.Params, paramView{prm.Name, prm.In, typ, yesNo(prm.Required), prm.Description})
	}
	for _, status := range sortedKeys(op.Responses) {
		rv, err := buildResponse(doc, where+" response "+status, status, op.Responses[status])
		if err != nil {
			return v, err
		}
		v.Responses = append(v.Responses, rv)
	}
	return v, nil
}

func buildResponse(doc *Doc, where, status string, r *Response) (respView, error) {
	rv := respView{Status: status, Schema: "-"}
	if r == nil {
		return rv, fmt.Errorf("%s: empty response", where)
	}
	if r.Ref != "" {
		resolved, err := resolveResponse(doc, r.Ref)
		if err != nil {
			return rv, fmt.Errorf("%s: %w", where, err)
		}
		r = resolved
	}
	rv.Description = r.Description
	for _, mt := range sortedKeys(r.Content) {
		media := r.Content[mt]
		if media.Schema != nil {
			name, err := schemaType(doc, media.Schema, where)
			if err != nil {
				return rv, err
			}
			rv.Schema = name
		}
		if media.Example != nil {
			js, err := toJSON(media.Example)
			if err != nil {
				return rv, fmt.Errorf("%s: %w", where, err)
			}
			rv.Examples = append(rv.Examples, exampleView{JSON: js})
		}
		for _, name := range sortedKeys(media.Examples) {
			ex := media.Examples[name]
			js, err := toJSON(ex.Value)
			if err != nil {
				return rv, fmt.Errorf("%s example %s: %w", where, name, err)
			}
			rv.Examples = append(rv.Examples, exampleView{Name: name, Summary: ex.Summary, JSON: js})
		}
	}
	return rv, nil
}

// schemaType returns the display type of a schema: a component name for
// references, otherwise the primitive type. Unsupported constructs fail.
func schemaType(doc *Doc, s *Schema, where string) (string, error) {
	if s == nil {
		return "-", nil
	}
	if s.Ref != "" {
		if _, err := resolveSchema(doc, s.Ref); err != nil {
			return "", fmt.Errorf("%s: %w", where, err)
		}
		return "`" + strings.TrimPrefix(s.Ref, refSchemas) + "`", nil
	}
	if err := checkSupported(s, where); err != nil {
		return "", err
	}
	return s.Type, nil
}

func checkSupported(s *Schema, where string) error {
	switch {
	case s.Items != nil, len(s.AllOf) > 0, len(s.OneOf) > 0, len(s.AnyOf) > 0:
		return fmt.Errorf("%s: unsupported schema construct (items, allOf, oneOf, anyOf)", where)
	}
	switch s.Type {
	case "object", "string":
		return nil
	default:
		return fmt.Errorf("%s: unsupported schema type %q (only object and string)", where, s.Type)
	}
}

func buildSchema(doc *Doc, name string, s *Schema) (*schemaView, error) {
	where := "schema " + name
	if err := checkSupported(s, where); err != nil {
		return nil, err
	}
	sv := &schemaView{Name: name, Description: strings.TrimSpace(s.Description)}
	required := map[string]bool{}
	for _, r := range s.Required {
		required[r] = true
	}
	for _, prop := range sortedKeys(s.Properties) {
		ps := s.Properties[prop]
		typ, err := schemaType(doc, ps, where+" property "+prop)
		if err != nil {
			return nil, err
		}
		var enum []string
		if ps != nil {
			enum = ps.Enum
		}
		desc := ""
		if ps != nil {
			desc = ps.Description
		}
		sv.Fields = append(sv.Fields, fieldView{prop, typ, yesNo(required[prop]), desc, enum})
	}
	return sv, nil
}

// collectErrorCodes pairs every error-code found in examples with its
// message and HTTP status.
func collectErrorCodes(doc *Doc) ([]errorCodeView, error) {
	seen := map[string]errorCodeView{}
	add := func(status string, val any) {
		m, ok := val.(map[string]any)
		if !ok {
			return
		}
		code, _ := m["error-code"].(string)
		msg, _ := m["error-message"].(string)
		if code != "" {
			seen[code] = errorCodeView{code, status, msg}
		}
	}
	scan := func(status string, r *Response) {
		if r == nil {
			return
		}
		for _, media := range r.Content {
			add(status, media.Example)
			for _, ex := range media.Examples {
				add(status, ex.Value)
			}
		}
	}
	for _, path := range sortedKeys(doc.Paths) {
		for _, method := range sortedKeys(doc.Paths[path]) {
			op := doc.Paths[path][method]
			if op == nil {
				continue
			}
			for status, r := range op.Responses {
				if r != nil && r.Ref != "" {
					resolved, err := resolveResponse(doc, r.Ref)
					if err != nil {
						return nil, fmt.Errorf("%s %s response %s: %w", strings.ToUpper(method), path, status, err)
					}
					r = resolved
				}
				scan(status, r)
			}
		}
	}
	out := make([]errorCodeView, 0, len(seen))
	for _, code := range sortedKeys(seen) {
		out = append(out, seen[code])
	}
	return out, nil
}

func resolveSchema(doc *Doc, ref string) (*Schema, error) {
	name, ok := strings.CutPrefix(ref, refSchemas)
	if !ok {
		return nil, fmt.Errorf("unsupported $ref %q (only %s*)", ref, refSchemas)
	}
	s, ok := doc.Components.Schemas[name]
	if !ok || s == nil {
		return nil, fmt.Errorf("unresolved $ref %q", ref)
	}
	return s, nil
}

func resolveResponse(doc *Doc, ref string) (*Response, error) {
	name, ok := strings.CutPrefix(ref, refResponses)
	if !ok {
		return nil, fmt.Errorf("unsupported $ref %q (only %s*)", ref, refResponses)
	}
	r, ok := doc.Components.Responses[name]
	if !ok || r == nil {
		return nil, fmt.Errorf("unresolved $ref %q", ref)
	}
	if r.Ref != "" {
		return nil, errors.New("nested $ref in components/responses is not supported: " + ref)
	}
	return r, nil
}

func toJSON(v any) (string, error) {
	b, err := json.MarshalIndent(v, "", "  ")
	if err != nil {
		return "", fmt.Errorf("example is not valid JSON: %w", err)
	}
	return string(b), nil
}

func sortedKeys[V any](m map[string]V) []string {
	keys := make([]string, 0, len(m))
	for k := range m {
		keys = append(keys, k)
	}
	sort.Strings(keys)
	return keys
}

func yesNo(b bool) string {
	if b {
		return "yes"
	}
	return "no"
}

// cell makes text safe for a Markdown table cell.
func cell(s string) string {
	s = strings.Join(strings.Fields(s), " ")
	if s == "" {
		return "-"
	}
	return strings.ReplaceAll(s, "|", "\\|")
}

var tmpl = template.Must(template.New("readme").Funcs(template.FuncMap{
	"cell":  cell,
	"fence": func() string { return "```" },
	"join":  strings.Join,
}).Parse(`<!-- This file is generated from api/openapi.yaml by 'make api-docs'. Do not edit it by hand. -->

> **Generated file.** Do not edit by hand. Change ` + "`api/openapi.yaml`" + ` and run ` + "`make api-docs`" + `.

# {{.Title}}

Version: {{.Version}}

{{.Description}}
{{if .Servers}}
## Servers
{{range .Servers}}
- ` + "`{{.}}`" + `
{{- end}}
{{end}}
## Authentication

Operations marked "None" need no credentials.
{{range .Schemes}}
- {{.}}
{{- end}}

## Operations

| Method | Path | Auth | Summary |
| --- | --- | --- | --- |
{{- range .Operations}}
| {{.Method}} | ` + "`{{.Path}}`" + ` | {{cell .Auth}} | {{cell .Summary}} |
{{- end}}
{{range .Operations}}
### ` + "`{{.Method}} {{.Path}}`" + `

{{.Summary}}
{{if .Description}}
{{.Description}}
{{end}}
Authentication: {{.Auth}}

{{if .Params}}Parameters:

| Name | In | Type | Required | Description |
| --- | --- | --- | --- | --- |
{{- range .Params}}
| {{.Name}} | {{.In}} | {{.Type}} | {{.Required}} | {{cell .Description}} |
{{- end}}
{{else}}Parameters: none.
{{end}}
Responses:

| Status | Description | Schema |
| --- | --- | --- |
{{- range .Responses}}
| {{.Status}} | {{cell .Description}} | {{.Schema}} |
{{- end}}
{{range $r := .Responses}}{{range .Examples}}
Example for {{$r.Status}}{{if .Name}} ({{.Name}}{{if .Summary}}: {{.Summary}}{{end}}){{end}}:

{{fence}}json
{{.JSON}}
{{fence}}
{{end}}{{end}}{{end}}
{{- with .ErrorSchema}}
## Error format

{{.Description}}

| Field | Type | Required | Description |
| --- | --- | --- | --- |
{{- range .Fields}}
| ` + "`{{.Name}}`" + ` | {{.Type}} | {{.Required}} | {{cell .Description}} |
{{- end}}
{{end}}
{{- if .ErrorCodes}}
### Error codes

| Error code | HTTP status | Error message |
| --- | --- | --- |
{{- range .ErrorCodes}}
| ` + "`{{.Code}}`" + ` | {{.Status}} | {{.Message}} |
{{- end}}
{{end}}`))
