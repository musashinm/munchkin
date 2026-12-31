# Contributing

Bug reports, feature requests and pull requests are welcome. For anything bigger than a small fix,
open an issue first, so we can agree on the change before you write it. By taking part, you agree to
follow the [code of conduct](CODE_OF_CONDUCT.md).

## Setup

Fork the repo, clone your fork and create a branch from `master`. You need Node 26, the version in
`.node-version`.

```sh
npm install --global "$(node -p "require('./package.json').packageManager")"
npm ci
npm run dev
```

The first command installs the npm version that `package.json` names, the same one CI uses.

There's also an optional Docker setup: `docker compose up`.

## Before you open a PR

The browser tests need Chromium's headless shell. Install it once, and again after a Playwright bump:

```sh
npx playwright install --only-shell chromium
```

On Linux, add `--with-deps` to get the system libraries it needs too, as CI does.

Run the same checks CI runs:

```sh
npm run ci:lint
npm run type-check
npm test
npm run test:browser
npm run build
npx wrangler deploy --dry-run
```

The last one deploys nothing and needs no Cloudflare account.

The `lint` job in `.github/workflows/ci.yml` also fails when the npm version in the `Dockerfile`
differs from `packageManager` in `package.json`, so change both together.

`npm run lint` fixes what it can, and `npm run format` runs Prettier on `src/`.

Open the PR against `master` in this repo. CI on a PR from a fork only starts after I approve the
run. PRs are squash-merged, and every merge deploys to the live site.

## Things to know

- `AGENTS.md` explains how the project works and why. It's written for coding agents, but it's the
  best reference for people too.
- Only the level decides who wins. The bonus never counts (see "Game rules" in `AGENTS.md`).
- The player list has two layouts, `PlayerRow.vue` for phones and `PlayerCard.vue` from `sm` up. A
  change to what a player shows goes in both.
- The 404 page is outside the Vue build, so a theme change has to be repeated in `public/404.css`.
- A change to the game logic in `src/game/` needs a unit test, and a change to a main flow needs a
  browser test in `src/__tests__/app.browser.ts`. The browser tests don't check how things look, so
  check UI changes in the browser at both widths.
- Don't add official Munchkin logos, artwork or card text.

Contributions are released under the [MIT license](LICENSE).
