#!/bin/bash
# CR-GC-1139 — UserPromptSubmit hook: tell user and agent when the session's context passes the limit.
#
# Every turn re-reads the whole context. Measured over 367 session logs (2026-10-16 .. 2026-12-13):
# 61 % of the cost is cache reading, half of the cost lies in turns above 200 k context, and 33 of
# 69 main sessions passed that mark. Nobody sees the mark fall while working — this hook says it.
# CR-GC-1192: the limit is `contextLimitTokens` of graphcode.config.jsonc (start value 200 k); init/upgrade
# write it as the argument below and as `autoCompactWindow`, so the tool compacts at the same mark.
# At the mark the session does not stop: close the CR, bring the run sheet up to date, keep working.
#
# Not a deny hook: it never blocks and always exits 0 (FAQ hook-blockiert-nicht).
# The limit comes from ONE place, the config; here it is the first argument of the registered command in settings.json.
# This script carries no value of its own; without a valid limit it says so in one sentence.
# Context of a turn = input + cache read + cache write of the last model answer of the main
# session in the transcript (`transcript_path`). A subagent's answer does not count.
# Protocol: UserPromptSubmit JSON on stdin; JSON with systemMessage (for the user) and
# hookSpecificOutput.additionalContext (for the agent) on stdout.

limit="$1"
input=$(cat)

case "$limit" in
  ''|*[!0-9]*|0)
    jq -n '{systemMessage:"graphcode: warn-context-size has no limit. settings.json passes it as the first argument of the hook command; nothing was checked."}'
    exit 0
    ;;
esac

transcript=$(printf '%s' "$input" | jq -r '.transcript_path // empty' 2>/dev/null)
[ -n "$transcript" ] && [ -f "$transcript" ] || exit 0

context=$(tail -n 400 "$transcript" 2>/dev/null \
  | jq -R 'fromjson? | select(.type == "assistant" and (.isSidechain != true)) | .message.usage | select(. != null)
           | ((.input_tokens // 0) + (.cache_read_input_tokens // 0) + (.cache_creation_input_tokens // 0))' 2>/dev/null \
  | tail -n 1)
case "$context" in
  ''|*[!0-9]*) exit 0 ;;
esac
[ "$context" -gt "$limit" ] || exit 0

jq -n --argjson c "$context" --argjson l "$limit" '
  ("graphcode: this session carries \(($c / 1000) | round) k tokens of context, above the limit of \(($l / 1000) | round) k (CR-GC-1139). Every turn re-reads all of it. Close the current CR, bring its run sheet up to date, and keep working: the tool compacts the context.") as $m
  | {systemMessage: $m, hookSpecificOutput: {hookEventName: "UserPromptSubmit", additionalContext: $m}}'
exit 0
