# FT-2 Frontend application layout

| Field | Value |
| --- | --- |
| Epic | EP-1 |
| Status | Draft |
| Requirements | REQ-APP-11, 12; REQ-DEL-01 to 04, 08, 09; REQ-NFR-02, 04; REQ-CON-02 ([docs/requirements](../../requirements/README.md)) |
| Area | frontend, CI |

## Description

Set up the React + Material UI frontend so later features can add pages with tests, with
runtime configuration loaded from `config.json`, a CI check on pull requests, and a Docker
image published on merge.

## Scope

1. **Frontend tech stack definition, in detail**: Node version, React, build tool, Material
   UI, router (hash routing), Auth0 SDK, unit test runner, ESLint, documented in
   `frontend/README.md` and kept in line with `.kiro/steering/tech.md`.
2. **Project structure** in `frontend/`: React app with Material UI theme following
   [Material Design 3](https://m3.material.io/get-started) guidance, app shell, hash routes
   for `/`, `/#login`, `/#profile` (placeholders), one sample component with a unit test,
   `Dockerfile` (multi-stage, nginx serving on port 3000).
3. **Runtime config**: `frontend/config/config.json` is served at `/config.json`. On first
   load the app fetches it before rendering and reads the backend `url` and the
   `idp.auth0` settings (domain, client id, audience, redirect URI). The file can be
   replaced at deploy time without rebuilding the image.
4. **CI on pull requests** (`.github/workflows/frontend-pr.yml`): runs on PRs to `main` that
   change `frontend/**`; runs unit tests and ESLint; the PR cannot merge if either fails.
5. **Image build on merge** (`.github/workflows/frontend-build.yml`): runs on push to `main`
   that changes `frontend/**`; builds `frontend/Dockerfile` and pushes
   `ghcr.io/vietvuh/hello-software-testing/fe:<commit-sha>` and `:latest`.

Out of scope: landing page content (FT-4), login and profile behaviour.

## Feature acceptance criteria

```gherkin
Scenario: Config is loaded at start-up
  Given /config.json is served with a backend url and Auth0 settings
  When the app loads in the browser for the first time
  Then it requests /config.json before rendering pages
  And the backend url and Auth0 settings are available to the app

Scenario: Config can change without a rebuild
  Given the frontend image is running
  When /config.json is replaced with a different backend url
  Then after a reload the app uses the new url

Scenario: Config is missing or invalid
  Given /config.json cannot be loaded or is not valid JSON
  When the app loads
  Then it shows a clear error message instead of a blank page

Scenario: Failing PR cannot merge
  Given a pull request to main changes files under frontend/
  When a unit test fails or ESLint reports an error
  Then the frontend-pr check fails and the PR cannot be merged

Scenario: Image is published on merge
  Given a change under frontend/ is merged to main
  When frontend-build finishes
  Then ghcr.io/vietvuh/hello-software-testing/fe has tags <commit-sha> and latest
```

## Candidate stories

- Define frontend tech stack in detail (docs).
- Scaffold React + Material UI app with theme and hash routes.
- Load `config.json` at start-up, with error state.
- Add frontend Dockerfile (nginx, port 3000, replaceable config).
- Add frontend-pr workflow and set it as a required check.
- Add frontend-build workflow publishing to GitHub Packages.

## Test focus

- Config loading: valid, missing, malformed (equivalence partitioning).
- Path filters and image tags, as in FT-1.

## Dependencies

- FT-3 provides the Auth0 values for `config.json`.

## Open questions

- The link given is Material Design 3. Material UI (MUI) is built on Material Design 2
  with M3-style theming possible; plan is MUI with an M3-inspired theme. Confirm, or
  choose Google's Material Web components instead.
