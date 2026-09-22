# Munchkin Tracker

A players' score tracker for the board game Munchkin, rebuilt from a 2015 jQuery and Bootstrap 3
version that lost all progress if the tab was refreshed. Rewritten in Vue 3, TypeScript, and
Tailwind CSS, with game state saved to the browser via localStorage.

Status: the code so far is the scaffold only. The tracker UI and the localStorage persistence come in
the next phase.

## Run it

Natively:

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
- `npm run lint`: oxlint then ESLint, both with `--fix`. Mutates files.
- `npm run ci:lint`: oxlint then ESLint, no `--fix`. The non-mutating check; this is what CI runs.
- `npm run format`: `prettier --write` on `src/`.

## Deploy

Cloudflare Workers Builds builds and deploys on every push to `master`. There's no manual deploy
step and no separate deploy job in GitLab CI, which only runs lint and type-check. Preview URLs
are off in `wrangler.jsonc`; preview builds for other branches are a separate dashboard setting
and stay off.

## Disclaimer

Unofficial fan project. Not affiliated with Steve Jackson Games or Galápagos Jogos.
