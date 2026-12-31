<!-- Found a vulnerability? Don't open a PR. Report it privately: https://github.com/musashinm/munchkin/security/advisories/new -->

## What changes and why

<!-- For a UI change, add screenshots at phone and desktop width. -->

## Related issue

<!-- "Closes #123", or "None" for a small fix. For anything bigger, please open an issue first. -->

## How you tested it

<!--
Run the checks CI runs before you open the PR:
https://github.com/musashinm/munchkin/blob/master/CONTRIBUTING.md#before-you-open-a-pr
CI only runs the main flows, so say here what you checked in the browser.
-->

## Checklist

<!-- CI can't check these. Delete the lines that don't apply. -->

- [ ] I checked UI changes in the browser at phone and desktop width.
- [ ] A change to what a player shows is in both `PlayerRow.vue` and `PlayerCard.vue`.
- [ ] A change to the game logic in `src/game/` has a unit test.
- [ ] A change to a main flow has a browser test.
- [ ] A theme change is repeated wherever the 404 page uses it (`public/404.css`, `public/404.html`).
- [ ] For a new external origin, inline script or inline style, or any edit to `public/_headers`, I ran `npm run build && npx wrangler dev` and saw no CSP errors in the browser console.
- [ ] A new runtime dependency has its notice in `public/third-party-notices.txt`.
- [ ] There are no official Munchkin logos, artwork or card text.
