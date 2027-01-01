/**
 * tool-context.ts — the ONE carrier of tool-layer shared state (MOD-mcp-tools, CR-GC-256).
 *
 * WHY a factory and not module-level state: `_graphVersion` and `toolWriteChain` carry
 * invariants that only hold with EXACTLY ONE instance per bound registry —
 *   - `_graphVersion` is monotone and resumed from the durable log (CR-GC-232/233); a
 *     second copy would hand two writers different OCC baselines.
 *   - `toolWriteChain` serializes check+gate+record as one unit; a second chain would
 *     let two tool writes interleave between the OCC check and the gate apply.
 * Splitting the registry into per-group modules that each built their own factory would
 * silently create those copies. So the state lives here, behind `createToolContext()`,
 * reachable only as `graphVersion()` (read) and `recordAudit()` (the single writer) —
 * structurally enforced instead of commented.
 *
 * @author andreas@siglochconsulting
 */

import { z } from 'zod';
import { join } from 'node:path';
import { readdirSync, readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import type { GraphCodeHarness } from '../kernel/harness.js';
import type { HarnessHandle } from '../kernel/harness-handle-contract.js';
import { leseSnapshot, snapshotPfad } from '../kernel/harness-import.js';
import { ToolContext, type RecordAuditAnfrageSchema } from './tool-context-contract.js';
import type { AuditLog, AuditEntry, OperationsLog, Graph, GraphNode, GraphEdge } from '@sigloch/graph-api-core';
import type { GateOutcome } from '../kernel/gate.js';
import { SE_DESCRIPTOR, FileOperationsLog, AuditEntrySchema } from '@sigloch/graph-api-core';
// CR-GC-314 REQ-A02: the rule-set version comes from the LOADED package, never from
// config — otherwise the trail records a claim instead of a fact.
import { RULES_VERSION } from '@sigloch/contracts/se';
import type { MutateCommand, MutateResult, StaleDelta, StaleDeltaEntry } from '@sigloch/contracts/harness';
import {
  materializeTrajectory,
  codeStateOf,
  type EditSource,
  type MutationTrigger,
  type TrajectoryStamps,
} from '../projections/trajectory.js';
import { ArbeitsmengeSchema, arbeitsmengeAusAudit, type Arbeitsmenge } from '../kernel/measure/working-set.js';
// The per-repo workspace dir is named ONCE (scaffold-templates); the feed lands in
// graphcode's own workspace, not the predecessor's `.aimprove/` (CR-GC-330).
import { ModellDatei } from '../kernel/modell-datei.js';
import { arbeitsbereich } from '../kernel/workspace.js';

const { verzeichnis: GRAPHCODE_DIR } = arbeitsbereich();

/**
 * Truncation policy for `AuditEntry.intent` (CR-GC-354). The CONTRACT says the prompt is
 * truncated; this says where. Measured against 379 real prompts from 51 sessions of this
 * repo: median 126 chars, 7 of 379 above this bound — the cap costs almost nothing and
 * bounds the one pathological case (a 616 KB paste) that would otherwise dominate the trail.
 */
export const INTENT_MAX_CHARS = 4000;

/**
 * Provenance the recording host knows about the CURRENT write (CR-GC-354).
 *
 * DERIVED, never self-declared: this is deliberately NOT part of any tool input schema.
 * `consumerId` is the counter-example — it is a caller-supplied field and 40% of the
 * records carry its anonymous default; and a prompt a model writes about its own prompt
 * is a paraphrase, which is worthless as provenance precisely because it already contains
 * the interpretation. So the host sets this out of band and the model cannot reach it.
 *
 * SINGLE-SESSION ASSUMPTION: one context serves one writing session. `graphcode run`
 * (CR-GC-355) satisfies this by construction — it owns its process. The MCP path does
 * NOT when the host-shim proxies several sessions onto one host (CR-GC-235), so the
 * hook path (CR-GC-356) must key the prompt by session before it may set `intent` here.
 * Until then only `model` and `sessionId` are populated, both of which are constant per
 * process and therefore unaffected.
 */
export interface AuditOrigin {
  /** The LLM that emitted the commands, e.g. the executor's configured model. */
  model?: string;
  /** The triggering prompt VERBATIM. Capped here, on the way into the record. */
  intent?: string;
}

/** Where `.claude/hooks/record-prompt.sh` relays the verbatim user prompt (CR-GC-356). */
export const PROMPT_RELAY_DIR = join(GRAPHCODE_DIR, 'prompts');

/** Die Frage an `ps`: ein Feld eines Prozesses (CR-GC-1256). */
export const ProzessAbfrageSchema = z.strictObject({
  pid: z.number().int().positive(),
  feld: z.enum(['comm', 'ppid']),
});
/** Die Antwort von `ps`: die Zeile zum Feld. */
export const ProzessAuskunftSchema = z.string();
/** Startprozess der Suche nach dem Sitzungsprozess und ihr Ergebnis: dessen Nummer als Text, sonst keine (CR-GC-1256). */
export const EignerProzessStartSchema = z.number().int();
export const EignerProzessSchema = z.string().nullable();

/**
 * The client process this graphcode process belongs to (CR-GC-357), or null.
 *
 * Walks the parent chain to the first ancestor whose executable is named `claude`. Measured
 * ancestry of a real server: `node …/graphcode mcp` → `npm exec @sigloch/graphcode` → `claude`.
 * The match is on the EXECUTABLE basename, not on the command line, because the hook's own
 * shell carries `.claude/hooks/record-prompt.sh` in its arguments and would otherwise match
 * itself.
 *
 * This is the exact join key the relay needed. Time-based disambiguation cannot work here and
 * that is measured, not assumed: this machine ran FIVE live client processes with four relay
 * files written inside 24 minutes — no window separates them, but the ancestry does.
 */
export function resolveOwnerPid(startPid: number = process.ppid): z.infer<typeof EignerProzessSchema> {
  const frage = (abfrage: z.infer<typeof ProzessAbfrageSchema>): string => {
    const { pid, feld } = ProzessAbfrageSchema.parse(abfrage);
    return ProzessAuskunftSchema.parse(execFileSync('ps', ['-o', `${feld}=`, '-p', String(pid)], { encoding: 'utf8' })).trim();
  };
  let pid = startPid;
  for (let hop = 0; hop < 8 && pid > 1; hop++) {
    let comm: string;
    let ppid: string;
    try {
      comm = frage({ pid, feld: 'comm' });
      ppid = frage({ pid, feld: 'ppid' });
    } catch {
      return null; // process gone mid-walk, or no `ps` — not recorded, never a guess
    }
    if (comm.split('/').pop() === 'claude') return EignerProzessSchema.parse(String(pid));
    const next = Number(ppid);
    if (!Number.isFinite(next) || next === pid) return null;
    pid = next;
  }
  return null;
}

/**
 * Proxied-call depth (CR-GC-357). PROCESS-global on purpose, unlike everything else in this
 * file: it answers "is this process currently executing a call on someone else's behalf",
 * which is a property of the process, not of a bound registry.
 *
 * The elected host serves other sessions over the shim socket (CR-GC-235), and a proxied call
 * is indistinguishable from a local one at the handler. Its own relay would therefore be
 * stamped onto a foreign session's write — the exact wrong-pairing CR-GC-356 refuses to make.
 * While any proxied call is in flight NOBODY gets a prompt stamp: a concurrent local call
 * loses its stamp (a gap) rather than a proxied one gaining a false one (a defect).
 */
let _proxiedDepth = 0;

/** Der Schritt eines Aufrufs für eine andere Sitzung; `stand` liest nur (CR-GC-1240). */
export const FremdaufrufSchrittSchema = z.enum(['beginn', 'ende', 'stand']);
/** Zahl der laufenden Aufrufe für andere Sitzungen nach dem Schritt (CR-GC-1240). */
export const FremdaufrufTiefeSchema = z.number().int().nonnegative();

/** Der eine Zugang zu diesem Zustand: Socket meldet Beginn und Ende, der Kontext liest den Stand. */
export function fremdaufruf(schritt: z.infer<typeof FremdaufrufSchrittSchema>): z.infer<typeof FremdaufrufTiefeSchema> {
  if (schritt === 'beginn') _proxiedDepth += 1;
  if (schritt === 'ende') _proxiedDepth = Math.max(0, _proxiedDepth - 1);
  return _proxiedDepth;
}

/**
 * Read the prompt the client relayed for the CURRENT session (CR-GC-356), or null.
 *
 * AMBIGUITY IS RECORDED AS ABSENCE. One host process can serve several proxied sessions
 * (CR-GC-235) and the relay carries no marker tying a prompt to a specific tool call, so with
 * two live relays there is no way to tell whose prompt caused this write. Guessing — newest
 * wins, say — would stamp session B's prompt onto session A's record, and a wrong prompt→result
 * pairing is worse than a missing one: it poisons exactly the data this is collected for.
 * So: exactly one relay ⇒ use it, anything else ⇒ nothing. The hook prunes day-old files, which
 * is what keeps the ordinary one-session-per-repo case unambiguous.
 */
function readRelayedPrompt(
  repoRoot: string,
  ownerPid: string | null,
): { sessionId: string; prompt: string } | null {
  if (fremdaufruf('stand') > 0) return null; // serving someone else — see fremdaufruf
  if (!ownerPid) return null; // ancestry unknown ⇒ no exact match is possible ⇒ not recorded
  const dir = join(repoRoot, PROMPT_RELAY_DIR);
  let files: string[];
  try {
    files = readdirSync(dir).filter((f) => f.endsWith('.json'));
  } catch {
    return null; // no relay dir = no hook installed = not recorded
  }
  const mine: Array<{ sessionId: string; prompt: string }> = [];
  for (const f of files) {
    try {
      const raw = JSON.parse(readFileSync(join(dir, f), 'utf8')) as {
        sessionId?: unknown;
        prompt?: unknown;
        ownerPid?: unknown;
      };
      if (String(raw.ownerPid ?? '') !== ownerPid) continue;
      if (typeof raw.sessionId !== 'string' || typeof raw.prompt !== 'string' || !raw.prompt) continue;
      mine.push({ sessionId: raw.sessionId, prompt: raw.prompt });
    } catch {
      // torn or hand-mangled relay: skip the file, never throw on the write path
    }
  }
  // One client process, one relay. Two would mean the join key is not a key after all, and a
  // guess between them is exactly what this replaced.
  return mine.length === 1 ? mine[0] : null;
}

/**
 * The identity of ONE command of a delivered template batch — what editSource matches on.
 *
 * CR-GC-696C: the template is the BATCH graph_suggest delivers (`batchFor(edit)`), not the
 * mirrored `source/target/type` of the suggestion. Keying on the mirror alone made every
 * add-node proposal (RD-04, CR-SM-367) and every re-hang (`retire`/`retires`) read as
 * `authored`, although the author applied exactly the delivered batch. A node is identified
 * by uid + type (the name is presentation), an edge by its three ends; an op that a template
 * never contains (update-*, delete-node) has no key and so never counts as templated.
 */
function templateCommandKey(cmd: MutateCommand): string | null {
  switch (cmd.op) {
    case 'add-node':
      return `add-node|${cmd.node.uid}|${cmd.node.type}`;
    case 'add-edge':
    case 'delete-edge':
      return `${cmd.op}|${cmd.edge.sourceId}|${cmd.edge.targetId}|${cmd.edge.edgeType}`;
    case 'merge-nodes':
      return `merge-nodes|${cmd.sourceUid}|${cmd.targetUid}`;
    default:
      return null;
  }
}

/** An audit entry plus the CR-GC-434 trigger stamps (JSONL passes them through verbatim). */
export type StampedAuditEntry = AuditEntry & TrajectoryStamps & TouchedStamp;

/**
 * CR-GC-1072: die UIDs, die ein angewandter Zug berührt hat (aus dem Paar vorher/nachher des Gates).
 * Lokaler Stempel wie `codeState`; `AuditEntrySchema` kennt ihn nicht. Fehlt = nicht erfasst (Altbestand).
 */
export interface TouchedStamp {
  touchedUids?: string[];
}

/**
 * CR-GC-1072: die UIDs, die ein angenommener Zug berührt hat, gerechnet aus dem Paar vorher/nachher des
 * Gates (CR-GC-778), nicht aus den Befehlen: Knoten angelegt, gelöscht oder geändert; Kante angelegt,
 * gelöscht oder in den Attributen geändert, beide Enden. So stehen die Nachbarn gelöschter Knoten
 * (Kaskade) und die Knoten an umgehängten Kanten (merge-nodes) darin.
 */
function touchedUidsOf(before: Graph, after: Graph): string[] {
  const touched = new Set<string>();
  const nodeKey = (n: GraphNode): string => JSON.stringify([n.type, n.name, n.description ?? '', n.attributes]);
  const edgeKey = (e: GraphEdge): string => `${e.sourceId}|${e.targetId}|${e.edgeType}`;

  const nodesBefore = new Map(before.nodes.map((n) => [n.uid, n]));
  const nodesAfter = new Map(after.nodes.map((n) => [n.uid, n]));
  for (const [uid, n] of nodesAfter) {
    const old = nodesBefore.get(uid);
    if (!old || nodeKey(old) !== nodeKey(n)) touched.add(uid);
  }
  for (const uid of nodesBefore.keys()) if (!nodesAfter.has(uid)) touched.add(uid);

  const edgesBefore = new Map(before.edges.map((e) => [edgeKey(e), e]));
  const edgesAfter = new Map(after.edges.map((e) => [edgeKey(e), e]));
  const ends = (e: GraphEdge): void => {
    touched.add(e.sourceId);
    touched.add(e.targetId);
  };
  for (const [key, e] of edgesAfter) {
    const old = edgesBefore.get(key);
    if (!old || JSON.stringify(old.attributes) !== JSON.stringify(e.attributes)) ends(e);
  }
  for (const [key, e] of edgesBefore) if (!edgesAfter.has(key)) ends(e);

  return [...touched];
}

/** Der Typ des Kontexts lebt an seinem Vertrag (tool-context-contract.ts, CR-GC-523). */
export type { ToolContext };

/** Der Trailer graphVersion der committeten Modelldatei, 0 ohne Datei. */
function versionDesSnapshots(harness: GraphCodeHarness): number {
  const repoRoot = harness.getRepoRoot();
  const abs = join(repoRoot, snapshotPfad({ repoRoot, systemId: harness.getScope().systemId }));
  const text = new ModellDatei().text(abs);
  return text === null ? 0 : leseSnapshot(JSON.parse(text)).graphVersion;
}

/**
 * Create the single tool-layer context for one harness.
 *
 * Durable by default (CR-GC-232): the command log survives the process, anchored
 * BESIDE the store it describes (per store, never per repo — same rule as the O2
 * lock). Tests may inject an InMemoryAuditLog (dependency injection, no parallel path).
 */
export function createToolContext(
  griff: z.infer<typeof HarnessHandle>,
  log?: AuditLog,
  opts: { ownerPid?: string | null; template?: boolean } = {},
): ToolContext {
  // Der Vertrag des Griffs nennt die Glieder, nicht ihre Signaturen; die stehen an der Klasse. Keine Laufzeitprüfung:
  // die Vorlage des Proxys wirft bei jedem Zugriff, und eine zweite Paketkopie ist derselbe Griff.
  const harness = griff as GraphCodeHarness;
  const auditLog = log ?? new FileOperationsLog(harness.getStoreDir());
  // Version continuity (CR-GC-232): resume from the durable log's highest version —
  // never reset to 0 per session (CR-233 builds its OCC on this monotonicity).
  // Ein Arbeitsordner ohne Protokoll beginnt beim Trailer des Snapshots, aus dem sein Store befuellt wurde.
  const versioned = auditLog as Partial<Pick<OperationsLog, 'latestVersion'>>;
  const snapshotVersion = opts.template ? 0 : versionDesSnapshots(harness);
  let _graphVersion = Math.max(versioned.latestVersion?.() ?? 0, snapshotVersion);
  // Das Live-Event nennt die Version, die dieser Batch ergibt (CR-GC-809); gezählt wird hier. Die Vorlage
  // des Proxys bleibt ungebunden (CR-GC-235): sie hat keinen Harness und zählt nichts.
  if (!opts.template) harness.getHooks().setVersionSource(graphVersion);

  // Provenance (CR-GC-354). The session id is minted ONCE per context: it is the join key
  // that turns a flat record stream back into conversations, so it must be stable across
  // every record this process writes and distinct across processes.
  const _sessionId = `sess-${Date.now().toString(36)}-${randomUUID().slice(0, 8)}`;
  /**
   * CR-GC-613 — der Schnitt "seit Sitzungsstart". Einmal beim Binden genommen, nie neu: er ist
   * die Grenze, ab der die eigenen Schreibzuege zaehlen. `auditLog.query({ since })` liest damit
   * genau diese Sitzung, auch wenn der Log Eintraege frueherer traegt.
   */
  const _bootAt = new Date().toISOString();
  // The client process that owns this one (CR-GC-357) — resolved ONCE at bind: the ancestry
  // cannot change for a live process, and re-walking it per write would spawn `ps` per mutation.
  const _ownerPid = opts.ownerPid !== undefined ? opts.ownerPid : resolveOwnerPid(EignerProzessStartSchema.parse(process.ppid));
  function graphVersion(): number {
    return _graphVersion;
  }
  let _origin: AuditOrigin = {};
  function setOrigin(origin: AuditOrigin): void {
    _origin = { ...origin };
  }

  // -------------------------------------------------------------------------
  // Trigger stamps (CR-GC-434) - session-local recording state.
  // -------------------------------------------------------------------------

  /** Read tools completed since the last recorded mutation (names, first-call order). */
  let _consulted: string[] = [];
  function noteConsulted(toolName: string): void {
    if (!_consulted.includes(toolName)) _consulted.push(toolName);
  }

  /** Commands of the template batches graph_suggest delivered in THIS session (identity set for editSource). */
  const _deliveredTemplateEdits = new Set<string>();
  function noteTemplateEdits(commands: MutateCommand[]): void {
    for (const cmd of commands) {
      const key = templateCommandKey(cmd);
      if (key !== null) _deliveredTemplateEdits.add(key);
    }
  }

  /**
   * 'suggestion-template' iff the batch is non-empty and EVERY command is a command
   * of a template batch graph_suggest delivered in this session.
   * Everything else is by definition the author's own formulation - including a
   * template edit delivered by another process, which this session cannot
   * recognize (documented false negative; the safe direction).
   */
  function classifyEditSource(commands: MutateCommand[]): EditSource {
    if (commands.length === 0) return 'authored';
    const allTemplated = commands.every((cmd) => {
      const key = templateCommandKey(cmd);
      return key !== null && _deliveredTemplateEdits.has(key);
    });
    return allTemplated ? 'suggestion-template' : 'authored';
  }

  /**
   * The prompt identity of the LAST recorded mutation - the freshness anchor for
   * `trigger`: a mutation under a prompt not seen before is 'human-order', every
   * further one under the same prompt is 'agent-round'. Previews do not consume
   * freshness (a dryRun is consultation, not mutation).
   */
  let _lastPromptIdentity: string | null = null;
  function triggerStamp(relayed: { sessionId: string; prompt: string } | null): { trigger?: MutationTrigger } {
    // Same precedence as provenance(): an explicit origin prompt wins over the relay.
    const identity = _origin.intent
      ? `origin:${_origin.intent}`
      : relayed
        ? `relay:${relayed.sessionId}:${relayed.prompt}`
        : null;
    if (identity === null) return {}; // no prompt known => NOT RECORDED, never guessed
    const fresh = identity !== _lastPromptIdentity;
    _lastPromptIdentity = identity;
    return { trigger: fresh ? 'human-order' : 'agent-round' };
  }

  /**
   * The provenance half of a record (CR-GC-354): who, and on which prompt.
   *
   * ABSENCE IS THE STATEMENT — the same asymmetry `rulesPassed` established (CR-GC-314
   * REQ-A05). A missing `intent` means NOT RECORDED, never "empty prompt", so an unset or
   * empty origin must leave the field OFF the record rather than write `''`. Likewise
   * `intentTruncated` appears only when a cut actually happened: emitting `false` on the
   * 372-of-379 records that fit would be noise claiming to be information.
   */
  /** The relay read for the CURRENT record - computed once, shared by provenance + trigger. */
  function currentRelay(): { sessionId: string; prompt: string } | null {
    return _origin.intent ? null : readRelayedPrompt(harness.getRepoRoot(), _ownerPid);
  }

  function provenance(
    relayed: { sessionId: string; prompt: string } | null,
  ): Pick<AuditEntry, 'sessionId' | 'model' | 'intent' | 'intentTruncated'> {
    const out: Pick<AuditEntry, 'sessionId' | 'model' | 'intent' | 'intentTruncated'> = {
      // A relayed prompt brings the CLIENT's session id, which is strictly better provenance
      // than our minted one: it is the same id that names the transcript in ~/.claude/projects,
      // so a record stays joinable to its conversation for the ~30 days that one survives.
      sessionId: relayed?.sessionId ?? _sessionId,
    };
    if (_origin.model) out.model = _origin.model;
    const intent = _origin.intent ?? relayed?.prompt;
    if (intent) {
      if (intent.length > INTENT_MAX_CHARS) {
        out.intent = intent.slice(0, INTENT_MAX_CHARS);
        out.intentTruncated = true;
      } else {
        out.intent = intent;
      }
    }
    return out;
  }

  // Record a gated write in the audit log — WITH its command batch, so the log is
  // replayable (CR-GC-234). Every write tool must call this (no audit bypass).
  // OCC invariant (CR-GC-233): graphVersion counts APPLIED batches with >0 mutations only — a rejected
  // write changes no state, so it must not move the version (or a bystander's
  // rejected attempt would spuriously stale every other writer's baseVersion).
  /**
   * The positive half of the finding (CR-GC-314): which rules ran on this mutation and
   * returned nothing, plus the rule-set version they came from.
   *
   * `violations` is the negative half and has always been recorded. The positive half
   * was not, so an accepted mutation left an empty field — and "R-18 checked this edit
   * and passed it" cannot be recovered from "no violation". A later learning mechanism
   * can use the first statement and nothing at all from the second.
   *
   * REQ-A03 — no second rule run and no new engine API: this is set arithmetic over the
   * registered catalog and the violations the result already carries. The two halves are
   * therefore exactly complementary WITHIN one record, which is what makes the pair
   * readable at all.
   *
   * Rule IDs only, never rule text (REQ-A04).
   */
  function positiveHalf(result: MutateResult): { rulesPassed: string[]; rulesetVersion: string } {
    const fired = new Set(result.violations.map((v) => v.ruleId));
    return {
      rulesPassed: (SE_DESCRIPTOR.rules ?? []).map((r) => r.id).filter((id) => !fired.has(id)),
      rulesetVersion: RULES_VERSION,
    };
  }

  /** CR-GC-848: gegen welchen Code-Stand dieser Eintrag lief — auch an einer Vorschau, sie ist ein graph_mutate. */
  function codeStateField(): Pick<TrajectoryStamps, 'codeState'> {
    const codeState = codeStateOf(harness.getRepoRoot());
    return codeState ? { codeState } : {};
  }

  async function recordAudit({ consumerId, result, commands, stamps }: z.infer<typeof RecordAuditAnfrageSchema>): Promise<void> {
    // CR-GC-524: an accepted batch with 0 mutations changed no state — the version
    // (= "what a reader must re-read") stays where it is.
    if (result.success && result.mutations > 0) _graphVersion += 1;
    const relayed = currentRelay();
    // CR-GC-434: drain the consultation window - the reads since the LAST recorded
    // mutation belong to THIS one. Always an array on a mutate record: [] is the
    // determined statement "provably no consultation", never a gap. respondsTo /
    // editSource come from the gate path when it could determine them; absent
    // otherwise (e.g. a merge-replayed foreign batch's editSource) - the CR-GC-354
    // asymmetry, never a guess. Raw in-process harness.mutate() bypassing the tool
    // layer stays the documented CR-GC-252 gap: no log entry, no feed, no stamps.
    const consultedTools = _consulted;
    _consulted = [];
    const entry: StampedAuditEntry = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      consumerId,
      consumerType: 'agent',
      operation: 'mutate',
      result: result.success ? 'applied' : 'rejected',
      violations: result.violations as import('@sigloch/graph-api-core').RuleViolation[],
      graphVersion: _graphVersion,
      commands,
      ...positiveHalf(result),
      ...provenance(relayed),
      consultedTools,
      ...triggerStamp(relayed),
      ...(stamps?.respondsTo !== undefined ? { respondsTo: stamps.respondsTo } : {}),
      ...(stamps?.editSource !== undefined ? { editSource: stamps.editSource } : {}),
      // CR-GC-943: vom Schreiber genannt, an der Grenze gegen die Skill-Dateien geprueft. Fehlt = nicht erfasst.
      ...(stamps?.skill !== undefined ? { skill: stamps.skill } : {}),
      ...codeStateField(),
      ...(result.success && stamps?.states ? { touchedUids: touchedUidsOf(stamps.states.before, stamps.states.after) } : {}),
    };
    // CR-GC-1020: der Satz geht in einen anderen Prozess (Leser des Logs) — Vertrag pruefen, das
    // Original schreiben. Das Schema nennt die Stempel nicht; seine Kopie verloere sie.
    AuditEntrySchema.parse(entry);
    await auditLog.record(entry);
    // Re-project the feed from the log as the single source (CR-252). The write
    // above is the one truth; the feed is derived, so this can never diverge.
    //
    // BESIDE ITS LOG, not at the repo (CR-GC-449). The log is anchored per STORE
    // (`getStoreDir()`, CR-GC-232); a feed anchored per REPO only coincided with it
    // while store == `<repoRoot>/.graphcode` — the default. A harness on a temp store
    // with the real repoRoot (`lockDir`) then FULL-REWROTE the repo's live feed out of
    // its own fresh, foreign log: on 2026-08-27 that reduced 250 mutations of history
    // to the last session's two lines. Same directory as the log ⇒ `feed ===
    // project(log)` holds by construction and `getStoreDir()`'s contract ("a temp-store
    // harness must not touch the repo's live .graphcode") is kept by the feed too.
    // Read HERE (on a real write), never at bind time — the tool template must stay
    // unbound (host-shim proxy invariant, CR-GC-235).
    await materializeTrajectory({ log: auditLog, outDir: harness.getStoreDir() });
  }

  // Preview-Audit (CR-GC-276): dryRun-Verdicts sind die halbe F2-Evidenz — auch
  // VERWORFENE Kandidaten (Vorschlag → Ablehnung) müssen im Log stehen. Als
  // `operation:'validate'` von echten Writes unterscheidbar; die Version bewegt
  // sich nicht (nichts angewendet ⇒ kein OCC-Stale für andere Writer), der
  // Merge-Replay filtert auf operation:'mutate'.
  async function recordPreview(
    consumerId: string,
    result: MutateResult,
    commands: MutateCommand[],
    skill?: string,
  ): Promise<void> {
    const entry: AuditEntry & Pick<TrajectoryStamps, 'codeState' | 'skill'> = {
      id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      timestamp: new Date().toISOString(),
      consumerId,
      consumerType: 'agent',
      operation: 'validate',
      result: result.success ? 'applied' : 'rejected',
      violations: result.violations as import('@sigloch/graph-api-core').RuleViolation[],
      graphVersion: _graphVersion,
      commands,
      ...positiveHalf(result),
      // CR-GC-434: NO stamps on a preview - a dryRun is consultation, not mutation.
      // It neither drains the consulted window nor consumes prompt freshness.
      ...provenance(currentRelay()),
      // CR-GC-943: der Skill ist Herkunft, kein Ausloeser-Stempel — er steht auch an der Probe.
      ...(skill !== undefined ? { skill } : {}),
      ...codeStateField(),
    };
    AuditEntrySchema.parse(entry); // CR-GC-1020, wie in recordAudit
    await auditLog.record(entry);
    // Same anchor as the mutate path (CR-GC-449): the feed belongs to its log.
    await materializeTrajectory({ log: auditLog, outDir: harness.getStoreDir() });
  }

  // OCC (CR-GC-233): stale-write rejection at the tool layer. The check and the
  // gate apply must be ATOMIC relative to other tool-layer writes, so write tools
  // run on one promise chain (same pattern as the harness O3 mutex — the harness
  // serializes gate bodies; this serializes check+gate+record as one unit).
  // ---------------------------------------------------------------------------

  let toolWriteChain: Promise<unknown> = Promise.resolve();
  function serializeToolWrite<T>({ body }: { body: () => Promise<T> }): Promise<T> {
    const result = toolWriteChain.then(body, body);
    toolWriteChain = result.then(
      () => undefined,
      () => undefined,
    );
    return result;
  }

  /**
   * Reject a write whose base is older than the current graph — with the staleDelta
   * (CR-GC-243, contracts `StaleDeltaSchema`): the applied batches since baseVersion,
   * so the writer sees WHAT changed, re-reads, retries. Returns null when fresh.
   * audit-file stays internal; this is the boundary that maps its entries into the
   * contracts `StaleDeltaEntry` shape (`{ graphVersion, ts, changedUids }`).
   */
  async function occReject(
    consumerId: string,
    baseVersion: number | undefined,
    commands: MutateCommand[] | undefined,
    skill?: string,
  ): Promise<(MutateResult & { graphVersion: number }) | null> {
    if (baseVersion === undefined || baseVersion >= _graphVersion) return null;
    const all = (await auditLog.query({})) as AuditEntry[];
    const applied = all.filter((e) => e.result === 'applied' && (e.graphVersion ?? 0) > baseVersion);
    // CR-GC-1072: die berührten UIDs stehen im Eintrag (aus dem Paar des Gates), nicht aus den Befehlen
    // nachgerechnet. Ein Eintrag ohne das Feld (Altbestand) trägt [] und zwingt die Meldung auf „re-read“.
    const touchedOf = (e: AuditEntry): string[] | undefined => (e as StampedAuditEntry).touchedUids;
    const unknown = applied.filter((e) => touchedOf(e) === undefined).length;
    const entries: StaleDeltaEntry[] = applied.map((e) => ({
      graphVersion: e.graphVersion ?? 0,
      ts: e.timestamp,
      changedUids: touchedOf(e) ?? [],
    }));
    const changedUids = [...new Set(entries.flatMap((e) => e.changedUids))];
    const staleDelta: StaleDelta = {
      sinceVersion: baseVersion,
      currentVersion: _graphVersion,
      entries,
      changedUids,
    };
    const result: MutateResult = {
      success: false,
      appliedCommands: 0,
      mutations: 0,
      violations: [
        {
          ruleId: 'OCC',
          severity: 'error',
          message:
            `stale baseVersion ${baseVersion}: the graph is at version ${_graphVersion} — ` +
            `${entries.length} applied batch(es) landed since your read. ` +
            (unknown === 0 && entries.length > 0
              ? `If your batch touches none of changedUids, resend it unchanged with baseVersion = ${_graphVersion}; ` +
                `otherwise re-read those elements and retry. A batch that relies on a value or an absence you read re-reads.`
              : `Re-read (any read tool returns the current graphVersion), reconcile with the staleDelta, retry. ` +
                (unknown > 0 ? `${unknown} of ${entries.length} batch(es) carry no list of touched elements.` : '')),
        },
      ],
      confidence: 0,
      tier: 'block',
      stale: true,
      staleDelta,
    };
    await recordAudit({ consumerId, result, commands, stamps: skill !== undefined ? { skill } : undefined });
    return { ...result, graphVersion: _graphVersion };
  }

  // SCHEMA-tool-context (CR-GC-523): das Objekt, das jede Tool-Gruppe bekommt, ist
  /**
   * CR-GC-613 — die eigene Arbeitsmenge dieser Sitzung, aus dem Audit abgeleitet.
   *
   * Bewusst bei JEDEM Aufruf frisch gelesen statt in einer Closure mitgefuehrt: der Log ist die
   * eine Wahrheit ueber die Schreibzuege (`recordAudit` ist sein einziger Schreiber), und ein
   * zweiter Zaehler daneben waere eine zweite Wahrheit, die beim ersten Pfad an ihm vorbei
   * auseinanderlaeuft. Die Rechnung selbst ist rein und getestet (`arbeitsmengeAusAudit`).
   */
  async function arbeitsmenge(): Promise<Arbeitsmenge> {
    return ArbeitsmengeSchema.parse(arbeitsmengeAusAudit(await auditLog.query({ since: _bootAt })));
  }

  // Geprueft wird die Form; zurueck geht das Original, nicht die Kopie von parse.
  const context: ToolContext = {
    harness,
    auditLog,
    graphVersion,
    recordAudit,
    recordPreview,
    noteConsulted,
    noteTemplateEdits,
    classifyEditSource,
    setOrigin,
    sessionId: () => _sessionId,
    ownerPid: () => _ownerPid,
    serializeToolWrite,
    occReject,
    arbeitsmenge,
  };
  ToolContext.parse(context);
  return context;
}
