#!/bin/bash
# CR-GC-1135 — PreToolUse deny-hook: no reading of the model snapshot past the graph tools.
#
# The committed docs/graph/*.graph.json is a generated export of the live graph. A question to
# the model is answered exactly by graph_context / graph_impact / graph_elements / graph_get_edges.
# Measured over 367 session logs (2026-10-16 .. 2026-12-13): 2162 shell calls read the snapshot
# with `node -e`, python3, grep, cat or sed, against 1159 questions to the graph. The rule stood
# in CLAUDE.md and GRAPHCODE.md; prose did not hold it — this hook does.
#
# Blocked:  Read / Grep on docs/graph/*.graph.json of THIS repo, and a shell command that reads
#           it with an inline interpreter (node -e, python) or a text reader (grep, cat, sed, ...).
# Allowed:  git commands and repo scripts (`node scripts/x.mjs`), a state from history
#           (`git show <rev>:docs/graph/...` — the live graph does not know it), the snapshot of
#           ANOTHER repo (this session's host does not serve it), fixtures outside docs/graph/.
# Registered with matcher Bash|Read|Grep.
# Protocol: PreToolUse JSON on stdin; exit 2 BLOCKS + stderr to the agent; else exit 0.

input=$(cat)
tool=$(printf '%s' "$input" | jq -r '.tool_name // empty' 2>/dev/null)
root="${CLAUDE_PROJECT_DIR:-$PWD}"
SNAP='docs/graph/[^[:space:]"'"'"'*?]*\.graph\.json'

block() {
  echo "BLOCKED (CR-GC-1135): '$1' reads the model snapshot past the graph tools." >&2
  echo "Ask the graph instead: graph_context <uid> (node, edges, refs), graph_impact <uid> (what depends on it)," >&2
  echo "graph_elements {type, search} (which elements exist), graph_get_edges {uid, edgeType} (edges of a node)." >&2
  echo "A state from history stays readable: git show <rev>:docs/graph/<name>.graph.json | ..." >&2
  exit 2
}

# Is this absolute or repo-relative path the snapshot of THIS repo?
own_snapshot() {
  local p="$1"
  case "$p" in
    /*) ;;
    *) p="$root/$p" ;;
  esac
  case "$p" in
    "$root"/docs/graph/*.graph.json) return 0 ;;
  esac
  return 1
}

case "$tool" in
  Read|Grep)
    file=$(printf '%s' "$input" | jq -r '.tool_input.file_path // .tool_input.path // empty' 2>/dev/null)
    [ -z "$file" ] && exit 0
    own_snapshot "$file" && block "$tool $file"
    exit 0
    ;;
  Bash) ;;
  *) exit 0 ;;
esac

cmd=$(printf '%s' "$input" | jq -r '.tool_input.command // empty' 2>/dev/null)
[ -z "$cmd" ] && exit 0
printf '%s' "$cmd" | grep -Eq "$SNAP" || exit 0

# Another repo: the command changes into a directory outside this repo, or names the snapshot
# by an absolute path outside it.
if [[ "$cmd" =~ ^[[:space:]]*cd[[:space:]]+([^[:space:];\&]+) ]]; then
  dir="${BASH_REMATCH[1]}"
  dir="${dir/#\~/$HOME}"
  case "$dir" in
    "$root"|"$root"/*) ;;
    /*) exit 0 ;;
  esac
fi
abs=$(printf '%s' "$cmd" | grep -Eo "(^|[[:space:]\"'=(])/[^[:space:]\"']*$SNAP" | head -n 1 | sed -E 's#^[^/]*##')
if [ -n "$abs" ]; then
  own_snapshot "$abs" || exit 0
fi

# A state from history (`<rev>:docs/graph/...`) is not in the live graph.
without_history=$(printf '%s' "$cmd" | sed -E "s#[^[:space:]\"']+:$SNAP##g")
printf '%s' "$without_history" | grep -Eq "$SNAP" || exit 0

# Segments of the command line. A segment that starts with git, a file tool or a repo verb does
# not read the content: it is taken out before the interpreter check, so an interpreter on another
# file followed by `git add` of the snapshot passes (CR-GC-1135, correction of 2026-12-13).
segments=$(printf '%s\n' "$without_history" | sed -E 's/(\|\||&&|[;|])/\n/g')
HARMLESS='git|ls|wc|cp|mv|stat|du|npm|npx|cr|aise|echo|printf'
rest=$(printf '%s\n' "$segments" | while IFS= read -r segment; do
  first=$(printf '%s' "$segment" | sed -E 's/^[[:space:]]*//' | awk '{print $1}')
  printf '%s' "$first" | grep -Eqx "$HARMLESS" || printf '%s\n' "$segment"
done)

# An inline interpreter in what is left reads the file itself. Its code may contain `;`, so the
# check runs over all remaining segments together.
if printf '%s' "$rest" | grep -Eq "$SNAP" && printf '%s' "$rest" | grep -Eq '(^|[[:space:];|&(])(node|nodejs)[[:space:]]+(-e|--eval|-p|--print|--input-type)|(^|[[:space:];|&(])python3?[[:space:]]+(-c|-[[:space:]]|-$|<<)|(^|[[:space:];|&(])python3?[[:space:]]*<<'; then
  block "inline interpreter"
fi

# A text reader whose own pipeline segment names the snapshot.
READERS='grep|egrep|fgrep|rg|cat|sed|awk|jq|head|tail|less|more'
while IFS= read -r segment; do
  printf '%s' "$segment" | grep -Eq "$SNAP" || continue
  first=$(printf '%s' "$segment" | sed -E 's/^[[:space:]]*//' | awk '{print $1}')
  if printf '%s' "$first" | grep -Eqx "$READERS"; then
    block "$first"
  fi
done < <(printf '%s\n' "$segments")
exit 0
