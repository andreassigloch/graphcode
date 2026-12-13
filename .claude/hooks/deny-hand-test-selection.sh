#!/bin/bash
# CR-GC-1136 — PreToolUse deny-hook: the tests of a change come from the lane, not from the agent.
#
# `npm run verify:code` derives the test set of a change from the model and the load measurement
# and reports the results back to the graph. Measured over 367 session logs (2026-10-16 ..
# 2026-12-13): 2147 vitest runs with hand-picked files and 443 full runs against 324 runs of the
# lane. A hand-picked run reports nothing and is counted in no slip measurement. The rule stood in
# CLAUDE.md; prose did not hold it — this hook does.
#
# Acts only in a repo whose package.json carries the script `verify:code`. In any other repo
# `graph_tests` hands out the vitest command and the agent runs it by hand: there the hook ends
# without effect.
# Blocked:  `vitest run` / `npm test` without a file (the full suite — CI runs it), and
#           `vitest run <files>` when a named file is unchanged according to `git status`.
# Allowed:  the lanes (`npm run verify:code`, `verify:model`, `test:melden`), `vitest run <files>`
#           when every named file is changed or new (see it red, then green), and a command
#           prefixed with GRAPHCODE_HAND_TESTS=1 (reproducing a red CI test).
# Registered with matcher Bash.
# Protocol: PreToolUse JSON on stdin; exit 2 BLOCKS + stderr to the agent; else exit 0.

input=$(cat)
cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // empty' 2>/dev/null)
[ -z "$cmd" ] && exit 0
printf '%s' "$cmd" | grep -Eq 'vitest|npm[[:space:]]+(test|t|run[[:space:]]+test)([[:space:]]|$)' || exit 0
printf '%s' "$cmd" | grep -q 'GRAPHCODE_HAND_TESTS=1' && exit 0

# The directory the command runs in: a leading `cd <dir>`, else the session's cwd.
dir=$(printf '%s' "$input" | jq -r '.cwd // empty' 2>/dev/null)
[ -z "$dir" ] && dir="${CLAUDE_PROJECT_DIR:-$PWD}"
if [[ "$cmd" =~ ^[[:space:]]*cd[[:space:]]+([^[:space:];\&]+) ]]; then
  target="${BASH_REMATCH[1]}"
  target="${target/#\~/$HOME}"
  case "$target" in
    /*) dir="$target" ;;
    *) dir="$dir/$target" ;;
  esac
fi
[ -d "$dir" ] || exit 0
root=$(git -C "$dir" rev-parse --show-toplevel 2>/dev/null)
[ -z "$root" ] && exit 0
jq -e '.scripts["verify:code"]' "$root/package.json" >/dev/null 2>&1 || exit 0

block() {
  echo "BLOCKED (CR-GC-1136): $1" >&2
  echo "Run the lane instead: npm run verify:code — it derives the test set of the change from the model" >&2
  echo "and reports the results back to the graph. The full suite runs in CI on every push." >&2
  echo "A test file you are editing runs directly: vitest run <changed file>." >&2
  echo "To reproduce a red CI test, prefix the command with GRAPHCODE_HAND_TESTS=1." >&2
  exit 2
}

while IFS= read -r segment; do
  # Drop leading blanks, env assignments, `npx` and `timeout <n>`.
  s=$(printf '%s' "$segment" | sed -E 's/^[[:space:]]+//; s/^([A-Za-z_][A-Za-z0-9_]*=[^[:space:]]*[[:space:]]+)*//; s/^timeout[[:space:]]+[^[:space:]]+[[:space:]]+//; s/^npx[[:space:]]+(--?[a-z-]+[[:space:]]+)*//')
  if printf '%s' "$s" | grep -Eq '^([^[:space:]]*/)?vitest([[:space:]]|$)'; then
    printf '%s' "$s" | grep -Eq '^[^[:space:]]*vitest[[:space:]]+(--version|-v|--help|-h|list)([[:space:]]|$)' && continue
  elif printf '%s' "$s" | grep -Eq '^npm[[:space:]]+(test|t|run[[:space:]]+test)([[:space:]]|$)'; then
    :
  else
    continue
  fi
  files=()
  for word in $s; do
    word="${word%\"}"; word="${word#\"}"; word="${word%\'}"; word="${word#\'}"
    case "$word" in
      -*) ;;
      *.test.ts|*.test.tsx|*.test.js|*.test.mjs|*.test.cjs|*.spec.ts|*.spec.js|tests/*|test/*|*/tests/*|*/test/*) files+=("$word") ;;
    esac
  done
  if [ "${#files[@]}" -eq 0 ]; then
    block "'$s' runs the full suite by hand."
  fi
  unchanged=()
  for f in "${files[@]}"; do
    # A directory is a selection by hand, whatever it contains.
    if [ -d "$dir/$f" ] || [ -z "$(git -C "$dir" status --porcelain -- "$f" 2>/dev/null)" ]; then
      unchanged+=("$f")
    fi
  done
  if [ "${#unchanged[@]}" -gt 0 ]; then
    block "hand-picked test files that this change does not touch: ${unchanged[*]}"
  fi
done < <(printf '%s\n' "$cmd" | sed -E 's/(\|\||&&|[;|])/\n/g')
exit 0
