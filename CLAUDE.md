# graphcode — development guardrails

Read `README.md` first for what graphcode is and how to run it. This file is the binding set of
**constraints and invariants** for anyone (human or agent) working in this repo. General working
rules live in the user's global instructions; only what is specific to this repo is here.

**CR-Modus: graph** — CR text in `docs/cr/`, a lean CR node (id, title, status, scope edges) in the graph;
status derives from `open/`/`done/`; `aise cr close` mirrors it onto the node. `aise dispatch prepare` creates the node;
the scope edges go through `graph_mutate`. `cr vorlage` runs before `cr new`; one commit per CR (`cr close` stages, it does not commit). Family rule for items and CRs: `bok/docs/governance/ITEM-UND-CR.md`.

## What graphcode is / is not

- **IS:** a governed **graph substrate** (Bridge + Store + MCP surface). Agent-agnostic, headless,
  one Kuzu store per repo. A coding agent (Claude Code, OpenCode, …) is a client.
- **IS NOT:** a learning engine, a viewer/dashboard, or a code extractor/slicer. Harness-only.

## Ask the graph, don't grep for it

The graph answers structural questions **exactly**. Grep approximates them. Measured on 2026-08-27
during this repo's own restructure: **0 calls to `graph_impact`, 174 search operations** — while
the same rebuild moved 810 model elements. That is the failure mode this section exists to prevent.

| Question | Tool — not grep |
|---|---|
| What breaks if I change X? | `graph_impact(uid)` — the exact blast radius, typed and complete |
| What else hangs off this node? | `graph_expand(uid)` — one level deeper, on demand |
| What is X, and what does it require? | `graph_context(uid)` — description, edges, refs in one slice |
| Where is this realized in code? | the `realRef` attribute — `graph_context` returns it and lists gaps under `missingRefs`; never grep the name |
| Which elements of type X exist? | `graph_elements({type, search})` |
| Which tests must I run for *this* change? | `graph_tests({changeSet})` — the minimal `vitest run <affected files>`, not the whole suite |
| Which tests cover this node? | the node's `testRefs` from `graph_context` |
| Which rules are violated, and where? | `rules_get_violations` (`scope: "all"` for the whole model) |
| What should I do next? | `graph_generate` (the step) · `graph_readiness` (weakest dimension); the `vorschlag` of a `graph_mutate` result is for the user, not the agent |
| Which architecture move pays off? | `graph_suggest` (ranked against the target profile) |
| How coupled are the modules? | `graph_metrics` — cohesion per MOD |

**In Claude Code these tools are deferred** — the schema is not loaded, grep is. Load every reader
above in one call before the first structural question (CR-GC-638):
`ToolSearch select:mcp__graphcode__graph_impact,mcp__graphcode__graph_expand,mcp__graphcode__graph_context,mcp__graphcode__graph_elements,mcp__graphcode__graph_tests,mcp__graphcode__rules_get_violations,mcp__graphcode__graph_readiness,mcp__graphcode__graph_generate,mcp__graphcode__graph_suggest,mcp__graphcode__graph_metrics`

Grep stays right for what the graph does not model: *which file contains this string*, *where does
this symbol live now*, free-text search across prose. It is wrong for anything in the table above.

**Before a broad search, ask which of these tools answers the question.** A precise query beats
compressing a large result.

## Locked constraints

- **One store = Kuzu** — embedded, single-writer, exactly one owner process per repo. Never a second
  DB handle. Persistence is on disk, never `:memory:`.
- **One transport = MCP-stdio** for the agent (+ a read-only SSE bridge for a live viewer). No
  Express/REST in the core.
- **One Apply-Gate = `mutate()`** — every edit (human *or* AI) goes through the same gate; the author
  is only logged. No hand-edit of the graph SSOT. `reseed` / `rewind` / `seedFromJson` are
  **operations**, not edits — they replace the state, kernel-internal; neither a second write path
  nor a gate bypass (CR-GC-467).
- **Dependency direction is a DAG** — `kernel ← loop ← projections ← surface ← index/cli`. The
  kernel (store · measurement · gate) knows no client. The gate judges by rules and stores,
  nothing else: it imports no measurement and hands out the state before and after an accepted
  edit; whoever reports on an edit computes from that pair (CR-GC-778). Measurement (readiness,
  fit-advisory, test-selection) stays in the kernel because the harness reports with it. Enforced by
  `tests/import-boundaries.test.ts` as a ratchet: the known debt is listed there and may only
  shrink (CR-GC-467; derivation and measurement in CR-DRAFT-GC-466).
- **Two trees** — `MOD` is the dependency tree, `FUNC` the value tree (Grounding · Führung ·
  Optimierung · Betrieb). They do **not** mirror each other; cutting modules "along the story
  blocks" is not a cleanup (ITEM-2026-171, CR-GC-467).
- **SE ontology + `V3_RULES` come from `@sigloch/contracts/se`** — imported, never forked. A new
  ElementType/TraceType/TRACE_PATTERN/rule requires a contracts version bump, not a local rule parser.

All interfaces are Zod. Harness schemas (`HarnessConfig` / `MutateCommand` / `MutateResult`) live in
`@sigloch/contracts` — do not redefine them locally (no parallel paths).

## Enforced, not documented

These invariants are **enforced** — no prose-trust, no re-documenting as a rule:

- **Gate-only writes** — every model edit goes through `mutate()`; direct edits of the graph SSOT are
  blocked by the PreToolUse hook `.claude/hooks/deny-graph-write.sh` + the Apply-Gate.
- **Structural validity** — trace-pair legality against `TRACE_PATTERNS` is engine rule **R-18**
  (`@sigloch/contracts/se`); the gate does not call a separate `codec.validate()`.
- **Binding completeness** — a runnable TEST carries `testRef` (**R-19**), a realized FUNC carries
  `codeRef` (**R-20**); both surface as warnings in `rules_get_violations` / `readiness`. Export
  writes no file for a binding; `graph_tests` names a bound but missing test file under `unresolved`.
- **Dependency direction** — `tests/import-boundaries.test.ts`: an import pointing up the layer
  order fails the suite unless it is listed as known debt, and listed debt that no longer exists
  fails it too.
- **No binary / NUL corruption in source** — PreToolUse hook `.claude/hooks/deny-binary-source.sh`.
- **No reading of the model snapshot past the graph tools** — PreToolUse hook
  `.claude/hooks/deny-snapshot-read.sh` blocks it and names the call that answers (CR-GC-1135).
- **No test selection by hand** — PreToolUse hook `.claude/hooks/deny-hand-test-selection.sh` blocks
  a full run and a `vitest run` on files the change does not touch; it points to `npm run verify:code`.
  A test file being edited runs directly (CR-GC-1136).
- **Session size is announced** — UserPromptSubmit hook `.claude/hooks/warn-context-size.sh` tells user
  and agent when the context passes the limit. The limit is `contextLimitTokens` in `graphcode.config.jsonc`
  (start value 200 k); `init`/`upgrade` write it as the hook's argument and as `autoCompactWindow` in
  `.claude/settings.json`. Then: close the current CR, bring the run sheet up to date, keep working; the tool
  compacts (CR-GC-1139, CR-GC-1192).

## Working on the model

- **Decided questions come first:** `aise-bok/docs/knowledge/faq/INDEX.md` names every question we
  have decided (model, rules, CR, tests, way of working), one line each. If a name fits your question,
  read the first 20 lines of that entry — question and answer — before you answer or act. Read the
  rest (state, variants) only where the answer says "offen" or does not fit; then put the variants to
  the author instead of deciding. An open CR named there is newer than the file — read it.
- **uid spelling:** a new uid is `TYPE-slug` (e.g. `ACTOR-claude-code`), minted with `toElementUid(type, name)` from
  `@sigloch/contracts/se`; existing uids stay. FAQ `aise-bok/docs/knowledge/faq/uid-schreibweise.md` (CR-GC-1077).
- **Every model change goes through the tool layer** (`graph_mutate`), never raw `harness.mutate()`:
  the tool layer is where audit provenance and the trajectory feed are written. A raw mutation makes
  `graph_export` refuse its own change as a foreign clobber.
- **A temp-store harness must not point at the repo's `.graphcode`.** Source and target of the
  trajectory projection share one anchor; separating them silently overwrites the repo's feed.
- **After model changes:** re-export the SSOT (`scripts/export-graph.mjs`) and the views.
- **A running MCP host boots the code and rule catalog it started with.** After an upgrade or a
  restructure, restart it — a reseed fixes the data, not the rules it judges by.

## Test discipline

- After **every** `.ts` change: `npm run build` / `type-check`. No unchecked TypeScript commits.
- **While working, run the selected set, not the whole suite.** `graph_tests({changeSet})` walks
  `code node →satisfy/allocate→ REQ →verify→ TEST`, resolves each TEST via its `testRefs`, and emits
  the minimal `vitest run` command. The full suite is not the inner loop — that is where the graph
  pays for itself, and it went unused through the 2026-08-27 restructure (every agent ran the full
  suite, repeatedly).
- **The commitment behind the selection:** the tests of every blackbox and of its interfaces are
  bound 100 % (`testRefs`); what runs inside a blackbox (unit tests) the blackbox knows itself — in
  the selection that is the direct import. The CI job `schlupf-zeilen` records both ratios per CR (CR-GC-718).
- **No full run per CR where `verify:code` exists** (CR-GC-1047, se-bau Umsetzer Punkt 6). CI runs the whole suite on every push to master; the release
  train runs it before publish. The CI job `schlupf-zeilen` computes one line per CR at the run's commit; `npm run messung` appends the lines of new runs to
  `docs/messung/testauswahl.jsonl`: whether a red test lay **outside** the selection `verify:code`
  makes for that CR's change (Schlupf). A Schlupf is a gap in the selection — fix the selection, not
  the lane.
- **Three lanes, one rule: the lane must fit the diff** (CR-GC-399/535/541). The `pre-commit` hook
  names the lane for the staged diff and runs it; CI runs the full suite.

  | Lane | Verb | When | Scope |
  |---|---|---|---|
  | MODELL | `npm run verify:model` | only model, views, CRs or Markdown in the diff (`isModelLanePath`; skill texts under `.claude/` are CODE) | the tests that measurably read those files (`npm run verify:model:messen` writes `scripts/model-test-set.json`; a new or changed test turns `tests/verify-model.completeness.test.ts` red until measured) |
  | CODE | `npm run verify:code` | source files changed (`.ts`, and `.mjs/.cjs/.js` under `scripts/` and `bin/`), fixtures, skill texts | derived per changeset from the committed snapshot via `impactedTests()` — the same function `graph_tests` uses — plus every test whose measured run loads a changed file (`laedt` in `scripts/model-test-set.json`, CR-GC-1040; a test without measurement forces the FULL lane) |
  | VOLL | `npm test` | in CI on every push, before publish, and when `verify:code` falls back | the whole suite — the only lane that catches the clean-machine class |

- **A derived set is only as good as its binding.** `verify:code` prints the binding ratio of the
  changeset and every impacted TEST without `testRefs`, and falls back to the FULL lane whenever a
  changed source file has no node, a build/dependency trigger is in the diff, or the selection would
  be empty. A lane that reports green because it saw less is worse than no lane.
- **The lanes report back** (CR-GC-800). After the run, `verify:code` sends the changed
  nodes and the run report to `graph_test_ingest`: an impacted TEST without a fresh result loses its
  result, so `passed` never outlives the change. The model moves — commit `docs/graph` and `docs/views`
  with the change. A failed report turns the lane red; `--plan` reports nothing.
- **Read the `unresolved` list.** An unbound TEST has no run artifact; a selected run that
  skips it is not coverage, and `graph_tests` reports it rather than dropping it silently.
- **Real tests, no mocks.**
- Unit (gate / rule-eval) · integration (MCP + local Kuzu) · conformance (Format-E round-trip).
- A permanently red test file is not a parking spot — it is a blind spot. Two dead `exports`
  subpaths hid behind one for weeks.

<!-- graphcode:zusammenarbeit -->
# Zusammenarbeit
Ich definiere Use Cases. Alles andere verantwortest du.

Zu mir kommst du nur in zwei Fällen:
1. Ein neuer Use Case: Du formulierst ihn und wartest auf meine Freigabe.
2. Eine Architekturentscheidung mit echtem Trade-off: Du legst mir zwei Optionen
   mit Vor- und Nachteilen und deiner Empfehlung vor. Ich entscheide.

Alles darunter entscheidest du selbst und hältst es im Modell fest.
Wir sprechen über Use Cases, Optionen und Modell, nicht über Code. Den Stand berichtest du
als Use Cases, Anforderungen und Module aus dem Modell, nicht als Dateien.
Was sonst meine Freigabe braucht (Veröffentlichen, Regeltext, kostenpflichtiger Lauf), steht in
der Tabelle „Wer stellt ab, wer gibt frei“ in `bok/docs/governance/ITEM-UND-CR.md`.

Den Einstieg in den Graphen und die se-Skills trägt `GRAPHCODE.md`; sie wird nicht dauerhaft geladen, lies sie beim ersten Werkzeugaufruf.
<!-- /graphcode:zusammenarbeit -->
