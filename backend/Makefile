# Backend task runner. Same commands locally and in CI.
# govulncheck and mockgen are pinned in go.mod (`tool` directive) and run with `go tool`.
# golangci-lint is pinned here and run with `go run`, so no separate install is needed.
# `go run pkg@version` ignores go.mod, so Go would build the linter with the oldest toolchain
# that satisfies the linter's own go.mod. golangci-lint refuses to lint a module that targets a
# newer Go than the one it was built with, so we pin GOTOOLCHAIN to the toolchain selected by
# this module's go.mod (`go env GOVERSION` run here reports it).

GOLANGCI_LINT_VERSION := v2.15.0
GOLANGCI_LINT := GOTOOLCHAIN=$(shell go env GOVERSION) go run github.com/golangci/golangci-lint/v2/cmd/golangci-lint@$(GOLANGCI_LINT_VERSION)

REDOCLY_VERSION := 2.90.0

IMAGE_NAME ?= hello-be
IMAGE_TAG  ?= latest
export IMAGE_NAME IMAGE_TAG

# A Docker tag: letters, digits, _ . -; at most 128 characters; no leading . or -
IMAGE_TAG_PATTERN := ^[A-Za-z0-9_][A-Za-z0-9_.-]{0,127}$$

.PHONY: run tidy fmt lint test vuln build ci api-lint api-docs api-check docker-build

run:
	go run ./cmd/backend

tidy:
	go mod tidy -diff

fmt:
	$(GOLANGCI_LINT) fmt

lint:
	$(GOLANGCI_LINT) run

test:
	go test -race -coverprofile=coverage.out ./...

vuln:
	go tool govulncheck ./...

build:
	CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o bin/backend ./cmd/backend

api-lint:
	npx --yes @redocly/cli@$(REDOCLY_VERSION) lint --config api/redocly.yaml api/openapi.yaml

api-docs:
	go run ./cmd/apidocs -in api/openapi.yaml -out api/README.md

api-check: api-lint
	@go run ./cmd/apidocs -in api/openapi.yaml -out - | diff -u api/README.md - \
		|| { echo "api/README.md is out of date: run 'make api-docs'" >&2; exit 1; }

docker-build:
	@printf '%s' "$$IMAGE_TAG" | grep -Eq '$(IMAGE_TAG_PATTERN)' || { \
		echo "invalid IMAGE_TAG '$$IMAGE_TAG': use letters, digits, _ . - (max 128, no leading . or -)" >&2; \
		exit 1; }
	docker build -f Dockerfile -t "$$IMAGE_NAME:$$IMAGE_TAG" .

ci: tidy lint test vuln build api-check
