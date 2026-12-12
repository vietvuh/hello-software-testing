# Requirements Document

## Introduction

TK-7 is a backend task of FT-1 (backend application layout, REQ-DEL-01). It packages the Go backend as a small Docker image and makes the container build safe and reproducible. It adds or finishes three files in `backend/` and one Makefile target:

- `backend/Dockerfile`: multi-stage build. The build stage uses the official Go image and produces a static binary (`CGO_ENABLED=0`, `-trimpath`, `-ldflags "-s -w"`). The runtime stage uses `gcr.io/distroless/static:nonroot` and exposes port 8000. The image carries OCI labels, including `org.opencontainers.image.source=https://github.com/vietvuh/hello-software-testing`, so that GHCR links the package to the repository.
- `backend/.dockerignore`: keeps secrets, local files and build output out of the build context.
- `backend/.env.example`: placeholders for every variable the backend reads (TK-3: `APP_NAME`, `PORT`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE`, `CORS_ALLOWED_ORIGINS`). The file already exists from TK-1 and TK-31; TK-7 verifies and, where needed, completes it.
- `make docker-build` in `backend/Makefile`: builds the image locally, with the tag chosen by the `IMAGE_TAG` parameter (default `latest`). `backend/design/tech.md` and `backend/README.md` already announce it as added by TK-7.

The four acceptance scenarios of the task page are covered here: the image builds and runs (health returns 200), runs as non-root, is smaller than 30 MB, and holds no secrets.

Out of scope: the `backend-build` workflow that pushes the image (TK-10), the Docker Compose file (EP-3, FT-6), a Docker `HEALTHCHECK` (distroless has no shell or curl; the platform probes `/backend/v0/health`), Kubernetes manifests, image signing and vulnerability scanning of the image, any change to Go code, and anything in `frontend/` or `playwright/`.

Scope is `backend/` plus status updates in `docs/` (AGENTS.md "Scope of work"). Dependencies TK-3 (configuration) and TK-5 (health endpoint) are assumed done.

Sources: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-7-dockerfile.md`, `docs/requirements/delivery.md` (REQ-DEL-01, 02), `backend/design/tech.md`, `backend/design/product.md`, `backend/design/design.md`, `backend/README.md`, `backend/internal/config/config.go`, `.kiro/steering/tech.md`, `AGENTS.md`.

## Glossary

- **Backend**: The Go + Echo service in `backend/`, built from `./cmd/backend`.
- **Dockerfile**: The file `backend/Dockerfile`.
- **Build_Stage**: The first stage of the Dockerfile, based on the official `golang` image, that compiles the Backend binary.
- **Runtime_Stage**: The last stage of the Dockerfile, based on `gcr.io/distroless/static:nonroot`, that holds the binary and nothing else the Backend needs to run.
- **Backend_Image**: The Docker image built from the Dockerfile with `backend/` as the build context.
- **Build_Context**: The set of files in `backend/` that Docker sends to the builder.
- **Docker_Ignore_File**: The file `backend/.dockerignore`.
- **Env_Example**: The file `backend/.env.example`.
- **Env_File**: The local file `backend/.env`, which holds real values and is never committed.
- **Config_Variables**: The environment variables the Backend reads: `APP_NAME`, `PORT`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE`, `CORS_ALLOWED_ORIGINS`.
- **Docker_Build_Target**: The Makefile target `docker-build` in `backend/Makefile`.
- **IMAGE_TAG**: The make variable that sets the tag of the Backend_Image. Default `latest`.
- **IMAGE_NAME**: The make variable that sets the repository name of the Backend_Image. Default `hello-be`.
- **Health_Endpoint**: `GET /backend/v0/health`, which returns `200` with `{"status":"UP"}`.
- **Image_Size_Limit**: 30 MB, measured as the size Docker reports for the image (`docker image inspect`, field `Size`), where 1 MB is 1,000,000 bytes.
- **TK_7_Document**: `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-tasks/TK-7-dockerfile.md`.

## Requirements

### Requirement 1: Multi-stage Dockerfile

**User Story:** As a developer, I want a multi-stage Dockerfile for the Backend, so that I get a small image without build tools.

#### Acceptance Criteria

1. THE Dockerfile SHALL contain a Build_Stage and a Runtime_Stage.
2. THE Build_Stage SHALL use an official `golang` image whose Go version matches the `go` line in `backend/go.mod`.
3. THE Build_Stage SHALL compile `./cmd/backend` with `CGO_ENABLED=0`, `-trimpath` and `-ldflags "-s -w"`, the same flags as `make build`.
4. THE Runtime_Stage SHALL use `gcr.io/distroless/static:nonroot` as its base image.
5. THE Runtime_Stage SHALL contain the compiled Backend binary and no Go toolchain, no source code and no `.env` file.
6. THE Dockerfile SHALL declare `EXPOSE 8000`.
7. THE Dockerfile SHALL set the binary as the container entrypoint in exec form, so that the Backend receives SIGTERM and shuts down gracefully.
8. THE Dockerfile SHALL copy `go.mod` and `go.sum` and download the modules before it copies the source code, so that Docker reuses the module layer when only source files change.

### Requirement 2: OCI labels

**User Story:** As a maintainer, I want standard image labels, so that GHCR links the package to the repository and a reader can identify the image.

#### Acceptance Criteria

1. THE Dockerfile SHALL set the label `org.opencontainers.image.source` to `https://github.com/vietvuh/hello-software-testing` on the Runtime_Stage.
2. THE Dockerfile SHALL set the labels `org.opencontainers.image.title`, `org.opencontainers.image.description` and `org.opencontainers.image.licenses` on the Runtime_Stage.
3. WHEN the Backend_Image is inspected, THE Backend_Image SHALL show every label of criteria 1 and 2 with a non-empty value.

### Requirement 3: Image builds and runs

**User Story:** As a developer, I want to build and run the image with two commands, so that I can try the Backend without installing Go.

#### Acceptance Criteria

1. WHEN `docker build -t hello-be backend/` runs, THE Docker build SHALL finish with exit code 0.
2. WHEN a container runs from the Backend_Image with `-p 8000:8000` and valid Config_Variables, THE Backend SHALL answer `GET http://localhost:8000/backend/v0/health` with status `200` and the body `{"status":"UP"}`.
3. WHEN a container runs from the Backend_Image with `-e PORT=9000 -p 9000:9000`, THE Backend SHALL answer the Health_Endpoint on port 9000.
4. WHEN a container runs from the Backend_Image with `--env-file .env` made from the Env_Example, THE Backend SHALL start and answer the Health_Endpoint with status `200`.
5. WHEN a container runs from the Backend_Image and receives SIGTERM, THE Backend SHALL stop within 15 seconds with exit code 0.
6. IF a container runs from the Backend_Image with an invalid Config_Variables value, THEN THE Backend SHALL exit with a non-zero code and print a message that names the variable.

### Requirement 4: Non-root runtime

**User Story:** As a security-minded maintainer, I want the container to run without root rights, so that a flaw in the Backend has less impact.

#### Acceptance Criteria

1. WHEN the Backend_Image is inspected, THE Backend_Image SHALL show a configured user that is neither empty, `root` nor `0`.
2. THE Dockerfile SHALL set the user to the `nonroot` user of the distroless base image, in numeric or named form that `docker inspect` reports as non-root.
3. WHEN a container runs from the Backend_Image, THE Backend process SHALL run with a user id other than 0.
4. WHEN a container runs from the Backend_Image, THE Backend SHALL start without write access to the root file system.

### Requirement 5: Small image

**User Story:** As a developer, I want a small image, so that pulls and starts are fast and the attack surface is small.

#### Acceptance Criteria

1. THE Backend_Image SHALL be smaller than the Image_Size_Limit.
2. THE Build_Stage SHALL not leave its Go toolchain, module cache or source code in the Backend_Image.
3. WHEN the Backend_Image size is measured, THE measurement SHALL be recorded in the TK_7_Document with the command and the observed value.

### Requirement 6: No secrets in the image or the repository

**User Story:** As a security-minded maintainer, I want to be sure that no real value ends up in the image or in git, so that credentials never leak.

#### Acceptance Criteria

1. THE Env_Example SHALL contain a line for each of the Config_Variables.
2. THE Env_Example SHALL contain only placeholder or default values: no real Auth0 tenant, no token, no password and no key.
3. THE repository `.gitignore` SHALL ignore the Env_File, and the Env_Example SHALL stay tracked by git.
4. THE Docker_Ignore_File SHALL exclude the Env_File and every other file whose name starts with `.env`, except the Env_Example.
5. WHEN the Backend_Image is built while an Env_File exists in `backend/`, THE Backend_Image SHALL contain no `.env` file.
6. THE Dockerfile SHALL contain no `ENV`, `ARG` or `COPY` instruction that carries an Auth0 value or any other secret.
7. WHEN the image history of the Backend_Image is listed, THE history SHALL show no Config_Variables value.

### Requirement 7: Docker ignore file

**User Story:** As a developer, I want a small, clean build context, so that builds are fast and cache hits are stable.

#### Acceptance Criteria

1. THE Docker_Ignore_File SHALL exclude `.git`, `bin/`, `coverage.out`, the Env_File and its variants, and editor files.
2. THE Docker_Ignore_File SHALL exclude the Markdown documentation, `design/`, `api/` and the Dockerfile itself, unless the build needs the file.
3. THE Docker_Ignore_File SHALL keep `go.mod`, `go.sum`, `cmd/` and `internal/` in the Build_Context.
4. WHEN a file that the build does not need changes, THE Docker build SHALL reuse the cached layers of the Build_Stage that compile the binary.

### Requirement 8: Env example completeness

**User Story:** As a new developer, I want one example file that lists every setting, so that I can configure the Backend without reading the code.

#### Acceptance Criteria

1. THE Env_Example SHALL list `APP_NAME`, `PORT`, `AUTH0_DOMAIN`, `AUTH0_AUDIENCE` and `CORS_ALLOWED_ORIGINS`.
2. THE Env_Example SHALL describe in a comment the rule for `CORS_ALLOWED_ORIGINS`: comma separated `scheme://host[:port]`, no `*` and no trailing slash.
3. THE Env_Example SHALL describe in a comment that the Env_File is git-ignored and that real values never go into git.
4. WHEN the Backend starts from a copy of the Env_Example, THE Backend SHALL pass its configuration validation.
5. WHEN the Config_Variables change in `backend/internal/config/config.go`, THE Env_Example, `backend/README.md` and `backend/design/tech.md` SHALL change in the same pull request.

### Requirement 9: Local build command

**User Story:** As a developer, I want `make docker-build`, so that the build command is the same for everyone.

#### Acceptance Criteria

1. THE Docker_Build_Target SHALL run `docker build` with `backend/` as the context and the Dockerfile as the build file.
2. THE Docker_Build_Target SHALL name the image `hello-be`, the name used in `backend/README.md`, and SHALL tag it as Requirement 11 describes.
3. THE Docker_Build_Target SHALL be listed in the `.PHONY` line of `backend/Makefile`.
4. WHEN `make docker-build` runs in `backend/`, THE Makefile SHALL finish with exit code 0 and leave a Backend_Image `hello-be:latest`.
5. THE Docker_Build_Target SHALL stay outside the `ci` target, so that `make ci` needs no Docker daemon.

### Requirement 10: Documentation and backlog

**User Story:** As a student, I want the backend documents and the task page to match the files, so that I can trust them.

#### Acceptance Criteria

1. THE `backend/README.md` status note and "Run with Docker" section SHALL describe the working build and run commands and SHALL drop the statement that the Docker steps do not work yet.
2. THE `backend/design/design.md` project layout SHALL list `Dockerfile`, `.dockerignore` and `.env.example`.
3. THE `backend/design/tech.md` commands table SHALL list `make docker-build` without the words "added by TK-7" once the target exists.
4. WHEN the four acceptance scenarios are verified, THE TK_7_Document SHALL record one verification row per scenario with the command, the observed result and the Docker version, and SHALL set its status to `Done`.
5. WHEN the TK_7_Document status is set to `Done`, THE TK-7 row in `docs/epics-and-stories/EP-1-initialize-project-structure/FT-1-backend-application-layout.md` SHALL match.
6. THE TK_7_Document Definition of done item "Code and docs merged through a PR with green CI" SHALL stay unticked until the pull request merges.
7. THE change SHALL stay inside `backend/` and `docs/`, SHALL not change `frontend/`, `playwright/` or Go source files, and SHALL leave no temporary file or local image tag other than `hello-be:latest`. Tags created to verify Requirement 11 SHALL be removed after the check.

### Requirement 11: Image tag chosen at build time

**User Story:** As a developer, I want to pass the image tag when I build the image, so that I can build versions such as a commit SHA or a release number without editing any file.

#### Acceptance Criteria

1. THE Docker_Build_Target SHALL accept a make variable `IMAGE_TAG` that sets the tag of the Backend_Image, so that `make docker-build IMAGE_TAG=v1.2.3` produces `hello-be:v1.2.3`.
2. WHEN `IMAGE_TAG` is not given, THE Docker_Build_Target SHALL use the tag `latest`.
3. THE Docker_Build_Target SHALL also accept `IMAGE_TAG` from the environment, and a value given on the make command line SHALL take precedence.
4. THE Docker_Build_Target SHALL accept a make variable `IMAGE_NAME` that defaults to `hello-be`, so that `make docker-build IMAGE_NAME=ghcr.io/vietvuh/hello-software-testing/be IMAGE_TAG=<sha>` produces a name ready to push.
5. IF `IMAGE_TAG` is set to an empty value or to a value that Docker rejects as a tag (for example one with a space or a `:`), THEN THE Docker_Build_Target SHALL finish with a non-zero exit code and SHALL print the invalid value.
6. THE Dockerfile SHALL not contain the tag, so that the same Dockerfile builds any tag.
7. WHEN `make docker-build IMAGE_TAG=<tag>` finishes, THE Docker daemon SHALL list the Backend_Image under `hello-be:<tag>`, and a container started from that tag SHALL pass Requirement 3, criterion 2.
8. THE `backend/README.md` "Run with Docker" section SHALL give guidance on building with a chosen tag, containing at least:
   - the `make docker-build IMAGE_TAG=<tag>` command and the default `latest`;
   - the equivalent plain command `docker build -t hello-be:<tag> backend/`;
   - an example that builds with the short commit SHA, such as `make docker-build IMAGE_TAG=$(git rev-parse --short HEAD)`;
   - the command to run the tagged image, `docker run -p 8000:8000 hello-be:<tag>`;
   - the rules for a valid tag (letters, digits, `_`, `.` and `-`; at most 128 characters; no leading `.` or `-`);
   - the `IMAGE_NAME` example for a registry name.
9. THE `backend/design/tech.md` commands table SHALL list `make docker-build` with its `IMAGE_TAG` and `IMAGE_NAME` variables and defaults.
10. WHEN the tag behaviour is verified, THE TK_7_Document SHALL record a verification row with the command used with a chosen tag, the default-tag command, the invalid-tag result and the Docker version.
