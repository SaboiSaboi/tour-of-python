# Production image: a static site served by nginx.
# The app is a Nuxt SPA (ssr: false) and Python runs in the browser via
# Pyodide, so there is no Node server at runtime.
#
# Build from the repo root, since `npm run content` reads ../content and
# ../runner:
#   docker build -f client/Dockerfile -t tour-of-python .

FROM node:24-alpine AS builder

WORKDIR /app/client

# Install dependencies first for better layer caching. `npm ci` fails the
# build if package-lock.json is out of sync with package.json.
# --ignore-scripts skips `nuxt prepare` (postinstall), which needs the
# source; `nuxt generate` runs it anyway.
COPY client/package.json client/package-lock.json ./
RUN npm ci --ignore-scripts

COPY content /app/content
COPY runner /app/runner
COPY client ./
RUN npm run generate

# Serve stage
FROM nginx:1.27-alpine

COPY client/nginx.conf /etc/nginx/conf.d/default.conf
COPY --from=builder /app/client/.output/public /usr/share/nginx/html

HEALTHCHECK --interval=30s --timeout=3s --start-period=5s --retries=3 \
    CMD wget -qO- http://localhost/health >/dev/null || exit 1

EXPOSE 80
