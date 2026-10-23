# Dev-only image. Cloudflare Workers Builds does the production build and
# deploy, so there is no production stage here.
#
# The base MUST be glibc, not Alpine: workerd (pulled in by wrangler) ships
# no musl build, so npm installs the glibc binary on Alpine and it then fails
# at exec with "workerd: not found".
FROM node:24-bookworm-slim@sha256:55fb5f5a527ea2c5c4a95f963e48ef90aa38c7b346054fdc8ee9957a2b55d205

WORKDIR /app

# No COPY: compose bind-mounts the source and masks node_modules with a
# named volume, so the image holds only the runtime.
