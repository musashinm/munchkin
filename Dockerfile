# Dev-only image. Cloudflare Workers Builds does the production build and
# deploy, so there is no production stage here.
#
# The base MUST be glibc, not Alpine: workerd (pulled in by wrangler) ships
# no musl build, so npm installs the glibc binary on Alpine and it then fails
# at exec with "workerd: not found".
FROM node:24-bookworm-slim@sha256:d6aa754f16b3197301076f047b5def2f02ea1dbbc2ca920407d46d7ec7f87b20

WORKDIR /app

# No COPY: compose bind-mounts the source and masks node_modules with a
# named volume, so the image holds only the runtime.
