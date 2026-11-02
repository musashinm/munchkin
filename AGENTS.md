# Agent rules: Munchkin Tracker

## Stack

Vue 3.5 (`<script setup>`, TypeScript ~6.0) + Tailwind CSS v4 (CSS-first `@theme`,
`@tailwindcss/vite`) + Cloudflare Workers with static assets: an assets-only Worker, no `main`
script, no `@cloudflare/vite-plugin`. Vite 8 builds to `./dist`; Wrangler 4 serves it. No Vue
Router, no Pinia, a deliberate choice for a single-page, single-sitting tool with no routes and no
server state. Node 26 (`engines`: `^22.18.0 || >=24.12.0`).

Vitest (`npm test`) covers the pure game logic in `src/game/` only. There are no component tests.
`tsconfig.vitest.json` makes `npm run type-check` type-check the test files too.

`npm run lint` runs oxlint then ESLint, both with `--fix`, so it mutates files. `npm run ci:lint`
(`oxlint . && eslint .`) is the non-mutating check, and it's what `.gitlab-ci.yml` runs, alongside
`type-check` and `test`. Use `ci:lint` to check without touching files, `lint` to fix what it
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
card alexmaracinaru/white-octopus-62). Each player `<li>` in `PlayerList.vue` renders both
components and hides one per breakpoint, so a change to what a player shows has to be made in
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
`git`.

Both published ports are bound to `127.0.0.1`, so other machines on the network can't reach the dev
server. Nothing listens on 8787 by default: `wrangler dev` listens on the container's own loopback
unless told otherwise, so start it in the running container with
`docker compose exec web npx wrangler dev --ip 0.0.0.0` after a build.

The base image must be glibc (`node:26-bookworm-slim`), never Alpine: workerd, pulled in by
Wrangler, ships no musl build.

`node:26-bookworm-slim` has no system CA store (`/etc/ssl/certs` does not exist), and this Dockerfile
does not install `ca-certificates` to fix it. Two reasons that's fine here: `npm ci` uses Node's
own bundled CA trust store, not the system one, and this is a dev-only image (Cloudflare Workers
Builds does the production build and deploy), so this assets-only Worker never makes an outbound
HTTPS call through workerd at runtime. Verified: in this container, `npm ci`, `npm run build`,
`npx wrangler deploy --dry-run`, and curl checks against Vite on 5173 and `wrangler dev` on 8787
all passed with no CA store present.

`docker compose down` only stops containers started by `docker compose up`. A container started
with `docker compose run` keeps running after `down` and has to be stopped by name.

## Observability

`wrangler.jsonc` has `observability.logs` and `observability.traces` both enabled. This is an
assets-only Worker with no `main` script, so ordinary asset requests and 404-page fallbacks are
served without running any Worker code, meaning Workers Logs and Traces stay empty for normal site
traffic. That is expected.

Checked after the first deploy, on 2026-09-22: `/` returns 200 and `/nope` returns 404. A Workers
Observability query for service `munchkin` over the previous 7 days returned 0 events, even though
requests hit the site in that window. The same query for the `kleberkihara` Worker returned
events, so the query itself works. Responses send `Cache-Control: public, max-age=0,
must-revalidate`, with no `no-transform`.

Traffic numbers come from Cloudflare Web Analytics. The zone-level site for `kleberkihara.com.br`
has automatic setup and covers this hostname too: HTML served to a request that sends `Accept:
text/html` includes the `cloudflareinsights.com/beacon.min.js` script, which the edge injects. Plain
`curl` doesn't get it. No Worker code is involved; the only repo file that matters is
`public/_headers`, whose CSP has to allow the beacon (see Security headers). Confirmed the same day:
a Web Analytics GraphQL query (`rumPageloadEventsAdaptiveGroups`, last 24 hours) listed 10 page
loads for this hostname.

## Git workflow and CI/CD

`master` is protected. Work happens on a feature branch, merged through an MR that requires a
green pipeline.

`.gitlab-ci.yml` covers verification only: `npm run ci:lint`, `npm run type-check` and `npm test`,
on `node:26-alpine`. It never builds or deploys; Alpine is fine here because none of the jobs
execs workerd.

Dependency updates come from Renovate, which runs weekly (Mondays 03:00, São Paulo time) as the
bot account `musashinm-renovate` from the private `musashinm/renovate-runner` project;
`renovate.json` here is its config. Nothing automerges: CI doesn't build, and every merge to
`master` deploys, so build a Renovate MR locally (`npm ci`, `npm run build`,
`npx wrangler deploy --dry-run`) before merging it. Keep the run before 04:00 on Monday, because
Renovate's default lock-file maintenance schedule only opens MRs in that window.
`constraints.npm` stays at `^11` because npm 12 rejects the `@tailwindcss/oxide-wasm32-wasi`
tarball with `EALLOWREMOTE`, which fails every lockfile update. TypeScript 7 can't land until
typescript-eslint, pulled in by `@vue/eslint-config-typescript`, widens its `typescript <6.1.0`
peer range.

Cloudflare Workers Builds builds and deploys on every push to `master`. `.node-version` pins the Node major for those builds, because without it they use Cloudflare's default (24.22.1 on 2026-11-02). Keep it on the same major as the images in `Dockerfile` and `.gitlab-ci.yml`. `preview_urls: false` in `wrangler.jsonc` only turns off Preview URLs. Whether pushes
to other branches get preview builds is a separate Workers Builds setting in the Cloudflare
dashboard (branch control, "Enable Preview Builds"), and it should stay off. The custom domain
(`munchkin.kleberkihara.com.br`) is set via `routes[].custom_domain` in `wrangler.jsonc`, with
`workers_dev: false` so no `*.workers.dev` fallback is exposed.

The zone also has dashboard routes `kleberkihara.com.br/*` and `*.kleberkihara.com.br/*` pointing
at the portfolio Worker. After the first deploy the wildcard route caught this hostname ahead of
the Custom Domain, so the site served the portfolio. The fix is a dashboard zone route,
`munchkin.kleberkihara.com.br/*` with Worker set to None. It lives in the dashboard, not in
`wrangler.jsonc`. Keep it: removing it puts the portfolio back on this hostname.
