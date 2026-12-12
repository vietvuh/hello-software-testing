# syntax=docker/dockerfile:1

FROM node:26-alpine AS build
WORKDIR /app
# Node 26 no longer bundles Corepack; install it, then let it pick the pnpm
# version from "packageManager" in package.json.
RUN npm install --global corepack && corepack enable
COPY package.json pnpm-lock.yaml pnpm-workspace.yaml .npmrc ./
COPY scripts ./scripts
RUN pnpm install --frozen-lockfile
COPY . .
RUN pnpm build \
 && rm -f dist/config.json dist/config.json.tmp

FROM nginxinc/nginx-unprivileged:stable-alpine AS runtime
LABEL org.opencontainers.image.source="https://github.com/vietvuh/hello-software-testing"
COPY docker/nginx.conf /etc/nginx/conf.d/default.conf
COPY docker/security-headers.conf /etc/nginx/snippets/security-headers.conf
COPY --from=build /app/dist /usr/share/nginx/html
USER 101
EXPOSE 5173
