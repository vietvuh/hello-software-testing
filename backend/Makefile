# Backend task runner. Same commands locally and in CI.
# govulncheck and mockgen are pinned in go.mod (`tool` directive) and run with `go tool`.
# golangci-lint is pinned here and run with `go run`, so no separate install is needed.
# `go run pkg@version` ignores go.mod, so Go would build the linter with the oldest toolchain
# that satisfies the linter's own go.mod. golangci-lint refuses to lint a module that targets a
# newer Go than the one it was built with, so we pin GOTOOLCHAIN to the toolchain selected by
# this module's go.mod (`go env GOVERSION` run here reports it).

GOLANGCI_LINT_VERSION := v2.15.0
GOLANGCI_LINT := GOTOOLCHAIN=$(shell go env GOVERSION) go run github.com/golangci/golangci-lint/v2/cmd/golangci-lint@$(GOLANGCI_LINT_VERSION)

.PHONY: run tidy fmt lint test vuln build ci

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

ci: tidy lint test vuln build
