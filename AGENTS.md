# Agent rules: Munchkin Tracker

## Stack

Vue 3.5 (`<script setup>`, TypeScript ~6.0) + Tailwind CSS v4 (CSS-first `@theme`,
`@tailwindcss/vite`) + Cloudflare Workers with static assets: an assets-only Worker, no `main`
script, no `@cloudflare/vite-plugin`. Vite 8 builds to `./dist`; Wrangler 4 serves it. No Vue
Router, no Pinia, a deliberate choice for a single-page, single-sitting tool with no routes and no
server state. Node 26 (`engines`: `^22.18.0 || >=24.12.0`).

Vitest has two projects, both in `vitest.config.ts`. `npm test` runs `unit`, the pure game logic in
`src/game/`, in Node. `npm run test:browser` runs `browser`, the app's main flows in headless Chromium
(`src/__tests__/app.browser.ts`). Before the first run, and again after a Playwright bump, install the
browser with `npx playwright install --only-shell chromium`, adding `--with-deps` on Linux for its
system libraries. There are no tests per component. Each browser test loads the real `src/main.ts` in
an iframe, because `useGame()` keeps its state at module level and only a new document starts with a
fresh store. A new runtime dependency goes in the browser project's `optimizeDeps.include`, or a cold
run (always the case in CI) can reload the page mid-test and hang.

`tsconfig.vitest.json` makes `npm run type-check` type-check the test files too.

`npm run lint` runs oxlint then ESLint, both with `--fix`, so it mutates files. `npm run ci:lint`
(`oxlint . && eslint .`) is the non-mutating check, and it's what `.github/workflows/ci.yml` runs, alongside
`type-check`, `test` and `build`. Use `ci:lint` to check without touching files, `lint` to fix what it
finds.

## Game rules

A player wins when their `level`, not `level + bonus`, reaches the win level, default 10. Bonus
never counts toward the win check, in either direction. The total shown per player is
`level + bonus`. This matches the real Munchkin rules: the official FAQ says you can only reach
level 10 by killing a monster, and nothing else can push you over the top once you're at level 9
(munchkin.game/gameplay/faq/).

On a win, the modal offers two choices: Rematch, which keeps the current players and resets each
one's level to 1 and bonus to 0, and New game, which clears all players. The win dialog is open
whenever the state has a winner, so a reload or another tab's update opens it too. Esc or a
backdrop click dismisses it for that winner until the winner changes or the page reloads, so a
mis-tap can be undone with the level stepper. Win level is 10 or 20; 10 can't be picked while any
player is above level 9.

The original 2015 jQuery implementation is preserved at the `v1-jquery` git tag. Read it with
`git show v1-jquery:js/system.js`.

## Persistence

`src/composables/useGame.ts` holds the game state in `@vueuse/core`'s `useLocalStorage`, with a
custom serializer whose `read` runs `parseStoredState` (`src/game/normalize.ts`). That one read path
covers first load, bad JSON, hand edits and other tabs' `storage` events.

- Key: `munchkin:v1`.
- Shape: `{ version: 1, winLevel: 10 | 20, players: { id: string, name: string, gender: 'M' | 'F',
level: number, bonus: number }[] }`.
- localStorage is user-editable (devtools, hand edits), so values read back from it aren't
  trustworthy as-is: normalize and clamp on read (level 1…winLevel, bonus -99…99, name trimmed,
  cut to 40 characters and non-empty, gender M or F; `src/game/normalize.ts` does this). A player
  whose `id` is missing, empty or already used by an earlier player gets a fresh one, so ids stay
  unique.
- A shape change means bumping the version in both the key and the stored `version` field, not
  reusing `munchkin:v1` for an incompatible shape.

## Design

Palette tokens live in `src/style.css` under `@theme`: parchment `#F7E8C4` (background), card
`#FFFBF0`, leather/ink `#2B1A0F`, gold `#D9A94E` with gold-deep `#B8873A` and gold-muted
`#8A6A3A`, mustard `#C9922E` for the primary action, win-red `#C0392B` reserved for the
win-adjacent and win states, bonus-positive `#4A6A2E`, bonus-negative `#A5342B`, disclaimer `#A38A5C`.
Mockup-derived tokens: row-border `#E3CFA0`, add-hover `#FBF3DE`, chip `#3A2410` with chip-label
`#C9AD7E`, ring-track `#F2E4C4` and ring-track-win `#FBE1DE`.

Cinzel 700 (Google Fonts) is used only for the "Munchkin" wordmark and the 404 page's "404."
Everything else uses the system sans stack: `ui-sans-serif, system-ui, -apple-system, 'Segoe UI',
sans-serif`.

The player list has two layouts. Below `sm` it's a column of rows (`src/components/PlayerRow.vue`);
from `sm` up it's a grid of dark cards (`src/components/PlayerCard.vue`, adapted from the uiverse
card alexmaracinaru/white-octopus-62). `public/third-party-notices.txt` holds the card's MIT notice,
the notices of the bundled libraries (Vue, VueUse, Tailwind CSS, Vite's preload helper) and this
project's own. Keep it in `public/`, so the build copies it to `dist` and it ships with the deployed
site. A new runtime dependency needs its notice added there.
Each player `<li>` in `PlayerList.vue` renders both components and hides one per breakpoint, so a
change to what a player shows has to be made in
both. The dashed add card at the end of the grid only exists when there are players; the empty
state keeps the full-width add button at every width. On the ink card the bonus is shown in
chip-label instead of bonus-positive or bonus-negative, which are under 3:1 contrast on ink; the
`+` or `-` sign carries the direction. The block behind the ring is card-coloured because
LevelRing draws its number in ink (win-red when the player is one kill from winning). LevelRing is
shared, and its 76px desktop size (`sm:size-19`) has to fit the card's 88px block.

No official Munchkin logo or artwork anywhere; the wordmark is typographic text only. The
disclaimer, shown on the page, is verbatim: "Unofficial fan project. Not affiliated with Steve
Jackson Games or Galápagos Jogos."

## The 404 page

`public/404.html` is standalone: its own `<head>`, its own stylesheet (`public/404.css`, linked as
`/404.css` so it resolves at nested paths), its own Google Fonts link. It sits outside the Vue
build, so it can't reach `src/style.css` or Tailwind tokens, and hardcodes the same hex values by
hand instead. A theme change has to be made in both places.

`wrangler.jsonc` sets `not_found_handling: "404-page"`, which is what makes the assets layer
return this page with a real 404 status instead of an empty body. The page carries
`<meta name="robots" content="noindex">`.

## Security headers

`public/_headers` sets the security headers on every response, including the 404 page. The
assets layer applies it and doesn't serve the file itself. The Vite dev server ignores it, so
check it with `npm run build && npx wrangler dev`.

`X-Frame-Options: DENY` and the CSP are both enforced. The CSP shipped as
`Content-Security-Policy-Report-Only` first and was switched to enforcing on 2026-10-10, after
production DevTools showed no violations on `/` or the 404 page and the beacon's `/cdn-cgi/rum`
requests returned 204. With no report endpoint, a violation only shows in the browser console, so
check it there after adding an origin.

The CSP allows three outside origins: `fonts.googleapis.com` for styles, `fonts.gstatic.com` for
fonts, and the Web Analytics beacon on `static.cloudflareinsights.com`, which the edge injects and
which reports to same-origin `/cdn-cgi/rum`. Only the beacon's path is allowed, in two forms:
`/beacon.min.js` matches that exact path, and `/beacon.min.js/` matches the versioned URL the edge
actually injects (`/beacon.min.js/v4…`). If Cloudflare moves the beacon to another path, analytics
stop with a CSP error in the console, so update both sources. A new external origin, an inline
`<script>` or `<style>`, or a `style=` attribute needs a CSP change.

HSTS and `X-Content-Type-Options: nosniff` come from the zone. Don't add them to `_headers`.

## Docker

Optional and additive. The native path, `npm install && npm run dev`, stays the default and
doesn't depend on Docker. `docker compose up` builds the dev image and
starts it; run one-off commands with `docker compose run --rm web <command>`, e.g.
`docker compose run --rm web npm run ci:lint`. Git commands stay on the host: the image has no
`git`. The browser tests stay on the host too: the image has no browser.

Both published ports are bound to `127.0.0.1`, so other machines on the network can't reach the dev
server. Nothing listens on 8787 by default: `wrangler dev` listens on the container's own loopback
unless told otherwise, so start it in the running container with
`docker compose exec web npx wrangler dev --ip 0.0.0.0` after a build.

The base image must be glibc (`node:26-bookworm-slim`), never Alpine: workerd, pulled in by
Wrangler, ships no musl build.

`node:26-bookworm-slim` has no system CA store (`/etc/ssl/certs` does not exist), so the Dockerfile
installs `ca-certificates`. `wrangler dev` needs it: without one, workerd exits at startup with "No
CA certificates were loaded from the system" (seen on 2026-11-02 on Node 24 and 26, with workerd
1.20261019.1 and 1.20261101.1). `npm ci`, `npm run build` and `npx wrangler deploy --dry-run` all
pass without it, so only starting `wrangler dev` shows the failure.

`docker compose down` only stops containers started by `docker compose up`. A container started
with `docker compose run` keeps running after `down` and has to be stopped by name.

## Observability

`wrangler.jsonc` has `observability.logs` and `observability.traces` both enabled. This is an
assets-only Worker with no `main` script, so ordinary asset requests and 404-page fallbacks are
served without running any Worker code, meaning Workers Logs and Traces stay empty for normal site
traffic. That is expected.

Traffic numbers come from the zone's Cloudflare Web Analytics site, which has automatic setup on and
covers this hostname too. The edge injects the `cloudflareinsights.com/beacon.min.js` script into
HTML served to a request that sends `Accept: text/html`. Plain `curl` doesn't get it. No Worker code
is involved; the only repo file that matters is `public/_headers`, whose CSP has to allow the beacon
(see Security headers).

## Git workflow and CI/CD

`master` is protected by a repository ruleset. Work happens on a feature branch, or on a fork for
outside contributors, and is squash-merged through a PR that requires the `lint`, `type-check`,
`test` and `build` checks to pass and one approval from a code owner. A new push dismisses earlier
approvals. The repository admin role is on the ruleset's bypass list in "always" mode, the same setup
as `vital-courier-site`, because GitHub doesn't count an author's approval of their own PR and the
owner is the only collaborator. That bypass also skips the required checks and allows direct pushes
to `master`, so don't use it to merge a red PR.

`.github/workflows/ci.yml` (GitHub Actions) covers verification only: jobs `lint`
(`npm run ci:lint`), `type-check`, `test` and `build`, on `ubuntu-latest` with the Node version from
`.node-version`. The `test` job runs `npm test`, installs Chromium and runs `npm run test:browser`.
The `build` job runs `npm run build` and then `npx wrangler deploy --dry-run`, which needs no
Cloudflare credentials. CI never deploys.

Dependency updates come from Dependabot (`.github/dependabot.yml`), weekly on Mondays at 09:00 São
Paulo time, for npm, the `Dockerfile` image and the actions in the CI workflow, and a version update
waits until the release is 7 days old. Security updates skip that cooldown. Minor and patch updates
are grouped per ecosystem. The vitest, vue, oxlint, tailwind and typescript-eslint families each get
their own group, majors included, and those groups have to stay above the catch-all group in the
file, because Dependabot puts a dependency in the first group it matches. Nothing automerges,
because every merge to `master` deploys. The browser tests run the dev modules, not the built `dist`,
so run a PR that bumps Vue, Vite or Tailwind locally before merging it.
`.github/CODEOWNERS` assigns every file to `@musashinm`, which is how PRs from Dependabot and
contributors request a review: `dependabot.yml` dropped its
`reviewers` option. Removing the admin bypass would lock the owner out of their own PRs while they
are the only collaborator. `package.json` pins `packageManager`
to npm 11, because Dependabot otherwise writes the lockfile with npm 12, which rejects the
`@tailwindcss/oxide-wasm32-wasi` tarball with `EALLOWREMOTE`. Dependabot has no lock-file
maintenance, so transitive dependencies only move when a direct one does or a security update lands;
refresh the lockfile by hand now and then. It ignores every major update of the Docker `node` image
and of `@types/node`: a new Node major is a hand change to the `Dockerfile`, `.node-version`,
`.tool-versions` and `@types/node` together. It also ignores TypeScript majors until
typescript-eslint, pulled in by `@vue/eslint-config-typescript`, widens its `typescript <6.1.0` peer
range. A `@dependabot ignore this major version` comment on a PR only skips that one major, so these
rules live in `dependabot.yml`.

Node can ship a new npm major inside one Node major (Node 20.7.0 moved from npm 9 to npm 10), so a
later Node 26.x could bring npm 12 and break `npm ci` on the same `@tailwindcss/oxide-wasm32-wasi`
tarball. Every CI job and the `Dockerfile` install the npm that `packageManager` names before
anything else, and the `lint` job fails when the `Dockerfile` line no longer matches `package.json`,
so bump both together. Workers Builds reads `packageManager` on its own.

`package.json` overrides `minimatch` to `^11.0.5` for `@typescript-eslint/typescript-estree` only,
because its latest release still asks for `^10.2.2` and every 10.x is affected by
GHSA-g3hv-75wg-m249. Drop the override once `npm view @typescript-eslint/typescript-estree
dependencies.minimatch` shows `^11`.

It also overrides `ws` to `^8.23.4` for `miniflare` only, because `miniflare`, pulled in by Wrangler,
pins 8.23.1, which has two high-severity advisories (GHSA-25qv-j4h4-x525 and GHSA-w7p6-25gg-jppr).
The override can't reach the copies of `ws` bundled inside Wrangler and `playwright-core`; only their
own releases can update those, and `npm audit` doesn't see them. Drop the override once Wrangler is
bumped to a release whose `miniflare` asks for `ws` 8.23.4 or later.

Cloudflare Workers Builds, connected to this GitHub repo, builds and deploys on every push to
`master`. `.node-version` pins the Node major for those builds, because without it they use
Cloudflare's default (Node 24 on 2026-11-02). CI reads the same file. Keep it on the same major as
the image in `Dockerfile`. `preview_urls: false` in `wrangler.jsonc` only turns off Version URLs.
Whether pushes to other branches get preview builds is a separate Workers Builds setting in the
Cloudflare dashboard (the Worker's Settings, in the build section), and it should stay off. The
custom domain (`munchkin.kleberkihara.com.br`) is set via `routes[].custom_domain` in
`wrangler.jsonc`, with `workers_dev: false` so no `*.workers.dev` fallback is exposed.

One piece of the production setup isn't in `wrangler.jsonc`: a zone route in the Cloudflare dashboard
for `munchkin.kleberkihara.com.br/*`, with Worker set to None. Only the maintainer can change it.
Keep it: without it, another Worker's wildcard route catches this hostname ahead of the Custom Domain
and the site serves the wrong project.
