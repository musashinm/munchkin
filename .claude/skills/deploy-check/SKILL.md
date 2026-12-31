---
name: deploy-check
description: Use when about to push commits or open a PR for the munchkin tracker, to run pre-push verification before it goes out, and again after a deploy lands to smoke-test the live site.
disable-model-invocation: true
---

# Deploy Check

## Overview

Pre-push checklist for this repo, plus the three checks that can only run after the deploy. It covers mechanical verification only, not code quality or design. The checks on the live site are for the maintainer, after a merge.

## Checklist

1. On a feature branch, not `master` (master is protected and rejects direct pushes).
2. Working tree clean (`git status`), no stray uncommitted files.
3. `npm run ci:lint` passes (`oxlint . && eslint .`). This is the non-mutating check, the same one the `lint` job in `.github/workflows/ci.yml` runs. Do not use `npm run lint` here: it runs oxlint and eslint with `--fix` and rewrites files.
4. `npm run type-check` passes (`vue-tsc --build`).
5. `npm test` passes (`vitest run --project unit`, the pure game logic in `src/game/`), and so does `npm run test:browser` (`vitest run --project browser`, the main flows in headless Chromium). On a fresh host, and after a Playwright bump, run `npx playwright install --only-shell chromium` first, adding `--with-deps` on Linux for the system libraries. Same checks as the `test` job in `.github/workflows/ci.yml`.
6. `npm run build`, then `npx wrangler deploy --dry-run`. This is an assets-only Worker with no `main` script and no `@cloudflare/vite-plugin`, so the dry-run reads `wrangler.jsonc` directly and takes its assets from `./dist`. Build first so `dist` exists and is current. The `build` job in CI runs the same two commands.

Every command above except the git and browser-test ones can also run in the optional dev container, by prefixing `docker compose run --rm web`, for example `docker compose run --rm web npm run ci:lint`. Git and browser-test commands stay on the host: the image has no `git` and no browser.

## After the deploy

Cloudflare Workers Builds deploys on every push to `master`, so the live site is the first place to confirm a deploy landed. Once the deploy finishes, smoke-test the site:

```sh
curl -fsS -o /dev/null -w '%{http_code}\n' https://munchkin.kleberkihara.com.br/
```

Expect `200`.

```sh
curl -sS -w '\n%{http_code}\n' https://munchkin.kleberkihara.com.br/nope
```

Expect status `404`, with a body containing `wrong door`. That text comes from `public/404.html` ("You kicked open the wrong door."), served through `not_found_handling: "404-page"`. Do not add `-f` to this second check: with `-f`, curl exits non-zero on any 4xx response, so the expected 404 would look like a failure. A 404 with an empty body means `not_found_handling` isn't taking effect and needs investigating.

```sh
curl -sI https://munchkin.kleberkihara.com.br/nope | grep -iE '^(content-security-policy|x-frame-options):'
```

Expect both headers from `public/_headers`, `content-security-policy:` (not `content-security-policy-report-only:`) and `x-frame-options: DENY`, on the 404 page too. If they're missing, check that `dist/_headers` exists after the build, and that the hostname isn't being caught by another Worker's wildcard zone route (see "Git workflow and CI/CD" in AGENTS.md).

## When NOT to Use

Not a substitute for a code review before merge. This only confirms the build is mechanically sound, not that the change is correct or well designed.
