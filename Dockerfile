# Dev-only image. Cloudflare Workers Builds does the production build and
# deploy, so there is no production stage here.
#
# The base MUST be glibc, not Alpine: workerd (pulled in by wrangler) ships
# no musl build, so npm installs the glibc binary on Alpine and it then fails
# at exec with "workerd: not found".
FROM node:26-bookworm-slim@sha256:91800df00693b328158b9ed5ed77eb28d63afdba500fed37789eed57dc17e214

# workerd won't start without a system CA store, and the slim image has none.
RUN apt-get update \
  && apt-get install -y --no-install-recommends ca-certificates \
  && rm -rf /var/lib/apt/lists/*

# Node can bundle a different npm major than package.json's packageManager.
# Install that exact npm; CI's lint job fails if this line drifts from it.
RUN npm install --global npm@11.21.2

WORKDIR /app

# No COPY: compose bind-mounts the source and masks node_modules with a
# named volume, so the image holds only the runtime.
