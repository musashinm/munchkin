# Security

Please don't open a public issue for a vulnerability. Use
[GitHub's private report form](https://github.com/musashinm/munchkin/security/advisories/new)
instead.

I support the live site, [munchkin.kleberkihara.com.br](https://munchkin.kleberkihara.com.br/), and
the current `master`. They can differ while a deploy is pending or after one fails.

The app is a static page with no accounts and no backend. Game data stays in the browser's
localStorage. The most useful reports are about script injection, the security headers in
`public/_headers`, the dependencies, or the CI workflow.
