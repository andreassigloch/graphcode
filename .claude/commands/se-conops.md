---
name: se-conops
version: 16
description: Concept of Operations (CREATE) — surface operational concerns (config/creds/user-mgmt/deploy) BEFORE use cases and write them as system-scoped non-functional REQ through the gate
---

**ConOps as a create skill** (the render counterpart is the view `docs/views/conops.md`): the operational concerns a system must answer *before* its use cases are decomposed — configuration, credentials/secrets, user management, deployment, observability, backup/restore, upgrade. A use case authored before these are settled rests on unstated operational assumptions.

## 1. Enumerate the operational concerns
Walk the standing checklist against the system: **config** (what is environment-specific), **parameters** (every value with a restriction, see `se:author-req`: which are runtime parameters, which start configuration, which invariants, which call values (they stand in the contract of one call), which are computed — where each kind is kept and managed: the settings store with its history, the configuration file, the code, the contract — and where each restriction is checked: code, contract or test — and each unit as an SI unit with its ISQ quantity kind, e.g. `ms` (time), `kW·h` (energy)), **creds/secrets** (what must never be in source), **user-mgmt** (who authenticates, what roles), **deploy** (how it ships + rolls back), **observability** (health, logs, metrics), **data lifecycle** (backup, retention, migration). For each, state whether the model already answers it.

**Access list (from the model, for creds/secrets).** Derive one line per access the build and the run need — every `io` FLOW to an `ACTOR` or a foreign system, every service with a domain, every private package registry, every deploy target (host, account):

| Access | Created by (human / agent) | Stored where | Check call |
|---|---|---|---|
| e.g. read key of the source API | human | secret store of the host | `GET /contacts` → 200 |

A line the model cannot fill is a gap of §5. `se-plan` turns every line with *human* into stage 0 (§4 there). Measured failure this list exists for (immo-infra, 2026-11-02..09): the build stopped 8 times for an access only the user could create — SSH key, DNS entry, registry token, two API keys, an agent key, an account token, a closing list of terminal commands.

**Questions to the author.** Ask (AskUserQuestion), unless a REQ already answers it, and write each answer through `se:author-req` (§3) as a REQ with its TEST. A decision in chat that is not a node is lost:
- **Legacy system:** must an existing system keep working until a switch-over? Which repos? → REQ (carrier SYS); `se-plan` adds a last stage *Switch-over* and every CR text names the condition.
- **Target environment:** do tests run on the target environment from the start? → REQ; `se-plan` adds stage 0 *Environment*.
- **Shared contracts:** where do SCHEMA used by several repos live, at which pinned version? → REQ; `se-plan` names it as a prerequisite in every CR.
- Any other gap the slices surface (hostnames, ports, accounts).

## 1a. Find the mode automata (the question catalog, CR-GC-1086)
A mode automaton is a **held** mode whose next value depends on the previous one and on an event. Find them here, in stages 1 to 3, before the use cases are cut. The three steps through the flow: **find** (this section: each automaton with its modes and its safe mode, written as a REQ through `se:author-req`), **fix** (stages 5 to 8: event = FLOW, transition = FUNC, the draft of the table from stage 6, the contract at the CDR mark, where MA-01 to MA-04 run), **test** (stages 9 to 12: a TEST with one case per row and per `ignored` pair, `se:author-req`). No new skill. Where the table stands and what checks it: FAQ `modus-automat-tabelle`.

**Demarcation first, for every candidate:** *Is the value stored, and does the next value depend on the previous one?* If the answer is no, it is a status computed per call, not an automaton: reject it and say so in one line. A list of values without a single event that changes one into another is no automaton either (an enumeration alone does not count).

Then ask one question per place where a held mode lives. Walk **server and client**; a client store that holds `loading`, `user` and `error` as separate fields is a mode held without an enumeration, and it counts:
- **Life cycle of an object** — which object passes through states (order, change request, route, block)? Name the events that move it, and the end of its life.
- **Operation and connections** — which part of the system is up, degraded or down by what it holds; which connections (socket, broker, mesh module online, offline, fault) keep a state between two calls? A configuration counts only when it changes at run time and the behaviour changes with it. Loading it once at start is not an automaton.
- **Session and sign-in** — what does the server hold, what does the client hold (token, user, loading, error)?
- **Device or actuator with a safe mode** — which physical thing has a mode, and which mode is safe when power, link or sensor fails?

Per automaton write the modes, the start mode, the safe mode (if a requirement asks for one) and the events. A REQ and a TEST follow as `se:author-req` describes; the table itself is not a graph element: it stands in the contract of the realization next to the enumeration (`realRef` on the SCHEMA of the modes).

## 2. Check what the graph already says
- `graph_elements` `{ "type": "ACTOR" }` and `{ "type": "SYS" }` — the operators and the system boundary the concerns attach to.
- `graph_elements` `{ "type": "REQ" }` — which operational concerns are already captured (`kinds` ∋ `non-functional`).
- `graph_get_edges` `{ "edgeType": "io" }` — actor↔system exchanges that imply a credential/config concern.

## 3. Write the answered concerns through the gate
For each concern the system MUST satisfy, author a `REQ` via `graph_mutate` (Apply-Gate, L2) — use `se:author-req` so each REQ ships with a verifying TEST in the same batch (a lone REQ is blocked by R-01). **Two things** make it operational, and the view (`docs/views/conops.md` §2) needs **both**:
Pass `skill: "se-conops"` on every `graph_mutate` call of this skill, so the audit counts the move under this skill.

1. **`attributes.kinds` = `["non-functional"]`** — `ReqKind` in `@sigloch/contracts` has exactly two values, `functional` and `non-functional`, and an operational concern is a `non-functional` one. The function that later realizes it (check 7 in `se:top-level`) gets its own `functional` REQ. (Until CR-GC-304 this skill offered it as an option and the view filtered on it — the table could never fill.)
2. **A trace that puts it at system scope** — `SYS compose REQ` (or `SYS satisfy REQ`), or an edge to/from an `ACTOR` for a user-mgmt/creds concern. A REQ allocated only to one FUNC/MOD is design, not ConOps, and will not appear in the view.

Inspect the returned `violations`; re-apply if blocked. Never hand-edit the SSOT.

## 4. Record the walk as a closed change request
A ConOps walk is a change to the model, and it is documented like one — one text, one node, edges to what it touched:
1. **Text.** Write the text to a file, then run `npx cr new --titel "<title>" --text <file>`. cr mints the number with the repo prefix, writes `docs/cr/open/<CR id>-<slug>.md` and the CR node and prints `{"id","pfad"}`; you choose no number. Write into that file what it carries: each concern of step 1 with its answer: the requirement written for it, or the gap and why it stays open.
2. **Model.** In the same `graph_mutate` batch as the requirements, add one `relation` edge from the CR node to every element you created (`CR relation → REQ`, `→ FUNC`, `→ MOD`, `→ UC`; the gate takes only FUNC, REQ, MS, MOD, SCHEMA, UC as target — hang a TEST's edge on its REQ). §6 of the ConOps view ("nature of changes / summary of impacts", 29148) is rendered from exactly those edges.

3. **Close.** `npx cr close <CR id>` moves the file to `docs/cr/done/` and sets the status on the node; you never write `status`.

A closed CR documents; it orders no build. What the requirements still need built is cut by `se-plan`.

## 5. Report the gaps
An operational concern with **no answer** is a blocking gap — list it explicitly (it is the ConOps equivalent of a never-performed analysis), not a silent omission.

Two gaps are **structural**, not yours to close ad-hoc: **modes of operation** (normal/degraded/maintenance) have no `MODE` element type — the view prints the gap; do not invent a local attribute for it. A mode automaton found in §1a is not a `MODE` element: it is the SCHEMA of its modes with the transition table in the contract (§1a). And a UC without an `FCHAIN` renders as "kein Betriebsablauf beschrieben" — that is a real finding, so either author the chain or leave it visible.

## 6. Stamp the task
Close the task with **one** `graph_mutate` batch on the SYS root. `analysisFreshness` is one attribute for all analyses and a patch replaces it whole: read SYS first (`graph_get_node`), keep every entry already in `analysisFreshness`, set `"conops": { graphVersion: <current graphVersion()> }`, and write the complete object with the `baseVersion` you read — after the operational REQ of step 3 are in the graph. The stamp records that this walk happened at that graph version; **AF-01** (the entry rule of the task `conops`) stays open until then. A ConOps that wrote no operational REQ and named no gap has not happened: leave AF-01 open instead of stamping an empty walk.

The output is the operational REQ in the graph, the closed CR that records the walk, and the named gaps — produced before the UCs are written.
