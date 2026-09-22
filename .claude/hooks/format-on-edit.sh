#!/usr/bin/env bash
# PostToolUse: run the repo's own Prettier on the file Claude just wrote.
# Skips silently when node_modules isn't installed on the host (Docker-only setups).
edited_file="$(node -e '
  const fs = require("node:fs")
  try {
    const input = JSON.parse(fs.readFileSync(0, "utf8"))
    process.stdout.write(input.tool_input?.file_path ?? "")
  } catch {}
' 2>/dev/null)"
project_dir="${CLAUDE_PROJECT_DIR:-}"
prettier_bin="$project_dir/node_modules/.bin/prettier"
[[ -n "$edited_file" && -f "$edited_file" && -x "$prettier_bin" ]] || exit 0
case "$edited_file" in
  "$project_dir"/src/*.vue | "$project_dir"/src/*.ts | "$project_dir"/src/*.css) ;;
  *) exit 0 ;;
esac
"$prettier_bin" --write --log-level warn "$edited_file" >&2 || true
exit 0
