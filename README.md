# Munchkin Tracker

A players' score tracker for the board game Munchkin, rebuilt from a 2015 jQuery and Bootstrap 3
version that lost all progress if the tab was refreshed. Rewritten in Vue 3, TypeScript, and
Tailwind CSS, with game state saved to the browser via localStorage.

Add players, track level and bonus, and get a win screen at level 10, or 20 for an Epic game. A
refresh or a closed tab doesn't lose the game.

Use it at [munchkin.kleberkihara.com.br](https://munchkin.kleberkihara.com.br/).

## Run it

Natively (the project is pinned to npm 11, so install that version first with the command in
[CONTRIBUTING.md](CONTRIBUTING.md)):

```sh
npm install
npm run dev
```

In Docker (optional; the native path above stays the default):

```sh
docker compose up
```

## Scripts

- `npm run dev`: start the Vite dev server.
- `npm run build`: type-check and build in parallel, output to `./dist`.
- `npm run build-only`: build without the type-check.
- `npm run preview`: preview the built `./dist` locally.
- `npm run type-check`: `vue-tsc --build`.
- `npm test`: run the Vitest unit tests for the game logic once.
- `npm run test:browser`: run the browser tests for the main flows once. They need Chromium, see
  [CONTRIBUTING.md](CONTRIBUTING.md).
- `npm run lint`: oxlint then ESLint, both with `--fix`. Mutates files.
- `npm run ci:lint`: oxlint then ESLint, no `--fix`. The non-mutating check; this is what CI runs.
- `npm run format`: `prettier --write` on `src/`.

## Deploy

Cloudflare Workers Builds builds and deploys this repo on every push to `master`. There's no manual
deploy step here and no deploy job in CI (GitHub Actions), which only runs lint, type-check, the
unit tests, the browser tests and a test build.
`preview_urls` is false in `wrangler.jsonc`, which turns off Version URLs; preview builds for other
branches are a separate dashboard setting and stay off.

To deploy your own copy, edit `wrangler.jsonc` first. Set `name` to one that no Worker in your
Cloudflare account uses, because deploying under an existing name replaces that Worker. Then change
`routes`, which points at my domain. If you don't have a domain on Cloudflare, remove `routes` and set
`workers_dev` to `true`.

Workers Builds isn't connected to a fork, so the automatic deploys above don't apply to it. After
configuring your Worker, deploy by hand:

```sh
npm run build && npx wrangler deploy
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md). Report vulnerabilities privately, as described in
[SECURITY.md](SECURITY.md).

## License

The code is under the [MIT license](LICENSE). It doesn't cover the Munchkin name or artwork, which
belong to Steve Jackson Games. The player card is adapted from someone else's MIT-licensed work,
and the built site bundles Vue, VueUse, Tailwind CSS and a Vite helper. Their notices and this
project's own are in [third-party-notices.txt](public/third-party-notices.txt), which the build
ships in `dist`.

## Disclaimer

Unofficial fan project. Not affiliated with Steve Jackson Games or Galápagos Jogos.
