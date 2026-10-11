#!/usr/bin/env bash
# PostToolUse: run the repo's own Prettier on the file Claude just wrote.
# Skips silently when node_modules isn't installed on the host (Docker-only setups).
# Both paths are resolved to their real locations first: the case globs below match
# `/` and `..`, so an unresolved `src/../x.ts` or a symlink out of src/ would pass.
# `--` keeps a path that starts with `-` from being read as a Node option.
resolve_real_path='try { process.stdout.write(require("node:fs").realpathSync(process.argv[1])) } catch {}'
edited_file="$(node -e '
  const fs = require("node:fs")
  try {
    const input = JSON.parse(fs.readFileSync(0, "utf8"))
    process.stdout.write(input.tool_input?.file_path ?? "")
  } catch {}
' 2>/dev/null)"
project_dir="${CLAUDE_PROJECT_DIR:-}"
# realpathSync("") resolves to the cwd, so check for empty values before resolving.
[[ -n "$edited_file" && -n "$project_dir" ]] || exit 0
edited_file="$(node -e "$resolve_real_path" -- "$edited_file" 2>/dev/null)"
project_dir="$(node -e "$resolve_real_path" -- "$project_dir" 2>/dev/null)"
prettier_bin="$project_dir/node_modules/.bin/prettier"
[[ -n "$project_dir" && -n "$edited_file" && -f "$edited_file" && -x "$prettier_bin" ]] || exit 0
case "$edited_file" in
  "$project_dir"/src/*.vue | "$project_dir"/src/*.ts | "$project_dir"/src/*.css) ;;
  *) exit 0 ;;
esac
"$prettier_bin" --write --log-level warn "$edited_file" >&2 || true
exit 0
