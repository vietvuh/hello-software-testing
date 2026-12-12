# syntax=docker/dockerfile:1

# Build stage: compile a static binary. The Go version matches the go line in go.mod.
FROM golang:1.27.5-alpine AS build
ENV GOTOOLCHAIN=local
WORKDIR /src

COPY go.mod go.sum ./
RUN go mod download

COPY cmd ./cmd
COPY internal ./internal
RUN CGO_ENABLED=0 go build -trimpath -ldflags="-s -w" -o /out/backend ./cmd/backend

# Runtime stage: the binary and nothing else.
FROM gcr.io/distroless/static:nonroot AS runtime

LABEL org.opencontainers.image.source="https://github.com/vietvuh/hello-software-testing" \
      org.opencontainers.image.title="hello-software-testing backend" \
      org.opencontainers.image.description="Go + Echo REST API of the hello-software-testing example app" \
      org.opencontainers.image.licenses="Apache-2.0"

COPY --from=build /out/backend /backend

USER 65532:65532
EXPOSE 8000
ENTRYPOINT ["/backend"]
