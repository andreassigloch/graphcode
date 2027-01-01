/**
 * tools/write.ts — the gated WRITE tools (MOD-mcp-tools, CR-GC-256).
 *
 * graph_mutate / graph_merge / graph_reseed. Every one of them
 * delegates to `harness.mutate()` (L2 gate symmetry — no bypass, no second write
 * path) and runs inside `ctx.serializeToolWrite()`, so the OCC check, the gate
 * apply and the audit record stay one atomic unit against other tool writes.
 *
 * @author andreas@siglochconsulting
 */

import { HarnessHandle } from '../kernel/harness-handle-contract.js';
import { z } from 'zod/v4';
import { isAbsolute, join } from 'node:path';
import type { MutateCommand, MutateResult, RuleViolation } from '@sigloch/contracts/harness';
import { GraphVersionSchema } from '@sigloch/contracts/harness';
import { readTestRefs } from '@sigloch/contracts/se';
import type { Graph } from '@sigloch/graph-api-core';
import { replayBranchLog, MergeReportSchema } from '../kernel/merge.js';
import type { GateOutcome } from '../kernel/gate.js';
import type { MCPTool, MCPToolRegistry } from '../kernel/tool-contract.js';
import { computeSteeringDelta, takeSteeringSnapshot } from '../kernel/measure/steering-snapshot.js';
import { stripViolationContext, groupViolationsByRule, type GroupedViolation } from '../kernel/evaluation.js';
import { GraphMutateAnswerSchema, type BindingReport, type GraphMutateAnswer } from './mutate-answer.js';
import type { SteerAdvisory } from '../kernel/measure/fit-advisory.js';
import { workOrderIsSilent, type WorkOrder } from '../kernel/measure/work-order.js';
import { zugBericht } from '../kernel/measure/zug-bericht.js';
import { offenePunkteNachAnwendung } from '../loop/next-step.js';
import { sitzungsgedaechtnis } from '../loop/sitzungsgedaechtnis.js';
import type { RespondsToViolation } from '../projections/trajectory.js';
import type { ToolContext } from './tool-context.js';
import { ToolContext as ToolContextSchema } from './tool-context-contract.js';
import { formatEToCommands } from '../kernel/format-e-commands.js';
import type { GateModus } from '../kernel/gate-modus.js';
import { COMMANDS_DIR, skillNames } from './scaffold-templates.js';

// -------------------------------------------------------------------------
// respondsTo (CR-GC-434) — which pre-existing violation a mutation ANSWERED.
// -------------------------------------------------------------------------

/** Identity a violation keeps across a mutation: rule + element. */
const violationIdentity = (v: RuleViolation): string => `${v.ruleId}|${v.elementId ?? ''}`;

/**
 * The gate violations (error/warning) present BEFORE a mutation and gone AFTER it —
 * a measured before/after delta over `harness.evaluateRules()`, never an inference
 * from hints or prompts. `info` findings are excluded: they are per-element
 * confirmations (VR-01), and "answered an info" is noise, not an episode. [] means
 * DETERMINED: this mutation closed nothing (the CR-GC-434 explicit empty).
 */
export function resolvedViolations(before: RuleViolation[], after: RuleViolation[]): RespondsToViolation[] {
  const remaining = new Set(after.map(violationIdentity));
  const seen = new Set<string>();
  const out: RespondsToViolation[] = [];
  for (const v of before) {
    if (v.severity !== 'error' && v.severity !== 'warning') continue;
    const key = violationIdentity(v);
    if (remaining.has(key) || seen.has(key)) continue;
    seen.add(key);
    out.push({ ruleId: v.ruleId, ...(v.elementId ? { elementId: v.elementId } : {}) });
  }
  return out;
}

// -------------------------------------------------------------------------
// Input schemas
// -------------------------------------------------------------------------

/**
 * OCC base version: the graphVersion the writer READ before composing this write.
 * Uses the promoted contracts schema (CR-GC-243): `GraphVersionSchema` from
 * `@sigloch/contracts/harness` (sigloch-modules CR-199/CR-200 adopted CR-GC-233's
 * shape) — no local parallel schema.
 */
const baseVersionField = GraphVersionSchema.optional().describe(
  'The graphVersion your last read returned. If the graph moved since, the write is REJECTED ' +
    'with the delta (changedUids = every element the batches since touched). If your batch touches none ' +
    'of changedUids, resend it unchanged with baseVersion = currentVersion; otherwise re-read those ' +
    'elements and retry. A batch that relies on a value or an absence you read re-reads. ' +
    'Omitting baseVersion skips the check (warning only).',
);

export const GraphMutateInputSchema = z
  .object({
    // ITEM-2026-604: der EINE Eingabeweg. `commands` ist entfallen — Maschinen-Konsumenten
    // schreiben ihre Kommandos mit `commandsToFormatE` (@sigloch/graph-api-core) als Text.
    formatE: z
      .string({
        error: 'graph_mutate braucht formatE — `commands` entfaellt (ITEM-2026-604); Kommandos schreibt ' +
          '`commandsToFormatE` aus @sigloch/graph-api-core als Text.',
      })
      .min(1)
      // CR-GC-722: nur was der Schreiber zum Schreiben braucht. Herkunft und Begruendung der
      // einzelnen Regeln stehen in den CRs, nicht im Schema — das laedt ein Client je Anfrage.
      .describe(
        'Knotenzeilen (`+ ~ - !`) stehen unter "## Nodes" + "### <TYPE>", Kanten unter "## Edges", ' +
          'Merges unter "## Merges" — eine Knotenzeile ohne Sektion ist ein Parse-Fehler. Derselbe ' +
          'Format-E-v2-Dialekt wie die Lese-Scheiben. ' +
          'Das Präfix ist die Operation: `+` legt an oder überschreibt, `-` löscht (nur was es gibt), ' +
          '`~` ändert Bestehendes als PATCH (nur was die Zeile nennt; unbekannte uid = Fehler), ' +
          '`M` ist die Merge-Zeile: `M quelle + ziel` lässt das ZIEL die QUELLE aufnehmen. ' +
          'Binden: `~ FUNC-x` + Folgezeile `@realRef {"file":…,"symbol":…}`; an einer TEST ' +
          '`@testRefs [...]` (ersetzt die Liste — alle Einträge nennen). ' +
          'Kante patchen: `~ A -t-> B [label:x]`; `[__edgeType:satisfy]` ändert den Typ, ' +
          '`[__flip:true]` die Richtung. ' +
          'Kanten zwischen bestehenden Knoten brauchen keine `### <TYPE>`-Sektion. ' +
          'Fan-out: `+ A -verify-> B, C` schreibt zwei Kanten; ein Inline-Attributblock gilt für ' +
          'alle Ziele der Zeile. ' +
          '`+ uid|text`: text ist die BESCHREIBUNG. Der Name reist als `[__name:Lesbarer Name]` oder ' +
          'als Folgezeile `@__name …` (bei Komma oder eckiger Klammer); ohne ihn wird die uid zum ' +
          'Namen (`nameWarning`). ' +
          'Dieselbe uid in einem Block zu löschen und zu schreiben wird abgelehnt.',
      ),
    dryRun: z
      .boolean()
      .default(false)
      .describe('true = volles Gate-Urteil, nichts wird persistiert; die graphVersion bewegt sich nicht.'),
    consumerId: z.string().default('mcp-client'),
    skill: z
      .string()
      .min(1)
      .optional()
      .describe(
        'Name des Skills, der diesen Zug veranlasst (z. B. `se-fmea`). Ohne Skill weglassen; unbekannter Name = Ablehnung.',
      ),
    baseVersion: baseVersionField,
    violations: z
      .enum(['summary', 'full'])
      .default('summary')
      .describe(
        'summary (Default): EIN Eintrag je (Regel, Meldungsmuster) mit `elements: [uid, …]`; `{el}` ' +
          'in message/fixHint steht für die uid. Ohne `context`. full: ein Eintrag je Element, ' +
          'ungekürzt. candidate_targets liefert rules_get_violations({scope:"all"}) nur mit detail: "full".',
      ),
  });

/**
 * Violations ohne `context` (CR-GC-309).
 *
 * `context` trägt `candidate_targets`/`existing_traces` — die Fix-Automations-Daten,
 * die den Löwenanteil der Antwortbytes ausmachen (im Feldtest 39 Kandidaten in EINER
 * Antwort, zwei Antworten über 60 KB, zusammen 20 % aller Tool-Ergebnisse). Für das
 * Reparieren eines Batches braucht der Autor sie nicht — `fixHint` sagt, WAS zu tun
 * ist, `elementId` sagt WO. Wer die Kandidatenliste wirklich braucht, fragt
 * `rules_get_violations`; das ist Query-Precision, nicht Result-Kompression.
 *
 * `fixHint` bleibt zwingend erhalten — ihn wegzukürzen machte aus einer reparierbaren
 * Violation eine undurchsichtige.
 */
function summarizeViolations<T extends { violations: MutateResult['violations'] }>(
  result: T,
): Omit<T, 'violations'> & { violations: GroupedViolation[] } {
  // CR-GC-398: EINE Implementierung der Projektion, geteilt mit
  // rules_get_violations — sonst entsteht sie dreimal leicht verschieden.
  // CR-GC-570: danach je Regel und Meldungsmuster falten statt je Element —
  // gemessen −64 % auf demselben Befundinhalt, weil in allen 487 Befunden des
  // Referenzlaufs die elementId IM Meldungstext stand und der Rest sich wortgleich
  // wiederholte. Eine Faktorisierung, keine Kürzung: kein Befund faellt weg, auch
  // kein blockierender.
  return {
    ...result,
    violations: groupViolationsByRule(stripViolationContext(result.violations)),
  };
}

/**
 * Advisory-Bloecke, die nichts melden, weglassen (CR-GC-576).
 *
 * Gemessen an `runs/opus5-5`, 23 Gate-Antworten: `workOrder` war 18-mal von 21 leer und
 * `steerAdvisory` **21-mal von 21** — durchgehend. Zusammen mit dem inzwischen entfernten
 * Architekturmass (CR-GC-1045) 11.990 Zeichen, die sagen, dass nichts passiert ist.
 *
 * WEGLASSEN, nicht kuerzen: „kein Feld" und „Feld mit lauter Nullen" sagen dasselbe, und wer
 * doch das Null-Delta braucht, liest es aus `graph_metrics` oder `graph_readiness`. Der
 * Unterschied ist, dass die Aussage „hier hat sich nichts geruehrt" dann null Zeichen kostet.
 *
 * Nur auf der LEITUNG, nie im Audit: `recordAudit`/`recordPreview` bekommen die volle
 * Fassung, denn der Trail ist Evidenz und kein Antwort-Budget — dieselbe Trennung, die
 * CR-GC-309 fuer die Violations gezogen hat.
 *
 * Beim Steuerwert heisst „nichts melden" bewusst ENG (CR-GC-576): `before`, `after` und `improvement` exakt null,
 * und der Zug entfernt nichts. `improvement === 0` allein genuegt nicht: bei stehendem Ueberschuss traegt der
 * Block den Pegel und `worstAt`. Bei der Dateiliste sagt es `workOrderIsSilent`.
 */
export function dropSilentAdvisories<T extends object>(result: T): T {
  const r = result as T & {
    steerAdvisory?: SteerAdvisory;
    workOrder?: WorkOrder;
    confidence?: number;
  };
  const out = { ...r };
  // CR-GC-590: `confidence` ist eine Konstante (0 oder 1) ohne einen einzigen Leser — weg.
  delete out.confidence;
  const s = out.steerAdvisory;
  if (s && s.before === 0 && s.after === 0 && s.improvement === 0 && !s.removesElements) delete out.steerAdvisory;
  if (out.workOrder && workOrderIsSilent(out.workOrder)) delete out.workOrder;
  return out as T;
}

/** Replay-based branch reintegration (CR-GC-234) — the semantic rebase. */
export const GraphMergeInputSchema = z.object({
  log: z
    .string()
    .describe(
      "Path to the BRANCH's durable command log (the worktree's .graphcode/audit.jsonl, CR-GC-232) — " +
        'absolute, or relative to this repoRoot.',
    ),
  sinceVersion: z
    .number()
    .int()
    .nonnegative()
    .describe(
      'The fork point: the shared base graphVersion (CR-GC-233). Branch entries with graphVersion > ' +
        'sinceVersion are replayed; everything at or before it is shared history.',
    ),
  dryRun: z
    .boolean()
    .default(false)
    .describe('true = merge preview: full report, but graph + log stay byte-identical.'),
  consumerId: z.string().default('graph-merge'),
});

export const GraphReseedInputSchema = z.object({
  path: z
    .string()
    .optional()
    .describe('Committed graph JSON path relative to repoRoot (default docs/graph/<systemId>.graph.json).'),
});

// -------------------------------------------------------------------------
// Binding
// -------------------------------------------------------------------------

/** Eine Ablehnung der Werkzeugschicht vor dem Gate: ein Fehler unter einer Kennung, nichts angewandt. */
function blocked(ruleId: string, message: string): MutateResult {
  return { success: false, appliedCommands: 0, mutations: 0, violations: [{ ruleId, severity: 'error', message }], confidence: 0, tier: 'block' };
}

/**
 * CR-GC-1194: die Ergebnisfelder eines testRefs-Eintrags schreibt nur graph_test_ingest. Gesperrt ist, was ein
 * Kommando NEU setzt oder aendert (Schluessel Datei+Fall gegen den alten Knotenstand); unveraendert
 * Mitgeschicktes und Entferntes bleiben frei. Die Sperre liegt hier, nicht im Gate: Ingest, Replay und Seeds
 * schreiben Ergebnisse durchs Gate.
 */
const ERGEBNISFELDER = ['result', 'ranAt', 'evidence'] as const;
function gesetzteErgebnisse(graph: Graph, commands: readonly MutateCommand[]): string[] {
  const schluessel = (r: { file: string; case?: string }): string => `${r.file.replace(/\\/g, '/').replace(/^\.\//, '')}#${r.case ?? ''}`;
  const refsVon = (attributes: unknown): Array<{ file: string; case?: string } & Record<string, unknown>> => {
    const read = readTestRefs(attributes as Record<string, unknown> | undefined);
    return read.state === 'bound' ? read.value : [];
  };
  const funde: string[] = [];
  for (const c of commands) {
    if (c.op !== 'add-node' && c.op !== 'update-node') continue;
    if (c.node.attributes?.testRefs === undefined) continue;
    const alt = new Map(refsVon(graph.nodes.find((n) => n.uid === c.node.uid)?.attributes).map((r) => [schluessel(r), r]));
    for (const r of refsVon(c.node.attributes)) {
      const vorher = alt.get(schluessel(r));
      for (const feld of ERGEBNISFELDER) {
        if (r[feld] !== undefined && r[feld] !== vorher?.[feld]) funde.push(`${c.node.uid} ${r.file}: ${feld}`);
      }
    }
  }
  return funde;
}

/** Die Eingabe von graph_mutate nach dem Parsen (Vorgaben gesetzt). */
export type GraphMutateInput = z.output<typeof GraphMutateInputSchema>;

/** CR-GC-321: der Hinweis, der den stillen `name = uid`-Fallback laut macht. */
const nameWarningFor = (unnamed: string[]): string | undefined =>
  unnamed.length === 0
    ? undefined
    : `${unnamed.length} node(s) carry no __name — their uid became the name: ${unnamed.join(', ')}. ` +
      'Format-E has two positional fields (uid|description); the name travels as ' +
      '[__name:…] inline or as an @__name line. Repair through the gate (update-node).';

const OCC_WARNING =
  'no baseVersion supplied — OCC check skipped (lost-update window). Pass the graphVersion ' +
  'your last read returned as baseVersion (CR-GC-233).';

// Takes the ALREADY-evaluated violation list (CR-GC-434): the same evaluateRules
// run now feeds both the missingRefs delta and the respondsTo stamp — one
// measurement, not two.
const missingRefIds = (violations: RuleViolation[]): Set<string> =>
  new Set(
    violations
      // R-19 testRefs, R-20 FUNC realRef, R-26 SCHEMA realRef (CR-211/228) — the presence rules
      // a binding (`~ uid` + `@realRef`/`@testRefs`) resolves; the delta confirms the realization.
      .filter((v) => v.ruleId === 'R-19' || v.ruleId === 'R-20' || v.ruleId === 'R-26')
      .map((v) => v.elementId)
      .filter((id): id is string => !!id),
  );

/**
 * Der Bindungsreport (CR-GC-611, seit CR-GC-685 am graph_mutate-Ergebnis; graph_realize ist mit CR-GC-685B entfallen): welche fehlenden
 * Code-Verweise der Batch geschlossen und welche er aufgerissen hat, und wie viele offen bleiben
 * — die Zahl, nicht die Liste. Nur wenn sich an den Verweisen etwas bewegt hat: ein Batch ohne
 * Bindung traegt kein Feld (dieselbe Regel wie CR-GC-576 — Schweigen kostet null Zeichen).
 */
const refsReport = (
  before: RuleViolation[],
  after: RuleViolation[],
): { refs: BindingReport } | Record<string, never> => {
  const vorher = missingRefIds(before);
  const nachher = missingRefIds(after);
  const resolved = [...vorher].filter((id) => !nachher.has(id));
  const introduced = [...nachher].filter((id) => !vorher.has(id));
  return resolved.length === 0 && introduced.length === 0
    ? {}
    : { refs: { resolved, introduced, openRefs: nachher.size } };
};

/** Prüft den Werkzeug-Kontext an der Grenze und verengt den Typ; weiter geht das Original. */
function istToolContext(kandidat: unknown): kandidat is ToolContext {
  return ToolContextSchema.safeParse(kandidat).success;
}

/**
 * SCHEMA-graph-mutate-anfrage: der eine Auftrag an das Gate hinter graph_mutate. MCP-Handler, Socket und
 * die Import-Verben teilen diesen Vertrag (CR-GC-1253).
 */
export const GraphMutateAnfrageSchema = z.object({
  // Der Vertrag haelt den Griff und das Audit-Log genauer als der Werkzeug-Kontext selbst: Dort bleiben sie
  // Objekte, weil der Host-Shim die Vorlage an einen gesperrten Stand-in bindet.
  ctx: z.strictObject({
    ...ToolContextSchema.shape,
    harness: HarnessHandle,
    auditLog: z.object({ record: z.function(), query: z.function() }),
  }),
  eingabe: GraphMutateInputSchema,
  modus: z.enum(['normal', 'import']),
});

/**
 * Der Rumpf von graph_mutate (CR-GC-1088): Decode, OCC, Gate, Audit, Antwort. Das MCP-Werkzeug ruft ihn mit
 * `normal`; den Modus `import` setzen nur die Import-Verben (import-sysml). Das Eingabeschema des Werkzeugs
 * kennt kein Feld fuer den Modus — kein zweiter Weg am Gate.
 */
export async function mutiereAmGate({
  ctx,
  eingabe,
  modus,
}: z.input<typeof GraphMutateAnfrageSchema>): Promise<GraphMutateAnswer> {
  if (!istToolContext(ctx)) throw new Error('[mutiereAmGate] ctx is not a ToolContext');
  const { harness, graphVersion, recordAudit, recordPreview, serializeToolWrite, occReject } = ctx;
  const input = GraphMutateInputSchema.parse(eingabe);
  const answer = await serializeToolWrite({ body: async () => {
    // CR-GC-943: der genannte Skill muss eine Skill-Datei des Repos sein — sonst waere er wieder ein
    // freies Etikett. Die Ablehnung steht im Log, ohne Skill: der Name ist ja keiner.
    const skill = input.skill === undefined ? undefined : skillNames(harness.getRepoRoot()).get(input.skill);
    if (input.skill !== undefined && skill === undefined) {
      const result = blocked('SKILL', `unbekannter Skill "${input.skill}": kein Skill unter ${COMMANDS_DIR}. Den Namen der Skill-Datei nennen oder das Feld weglassen.`);
      if (input.dryRun) await recordPreview(input.consumerId, result, []);
      else await recordAudit({ consumerId: input.consumerId, result, commands: [] });
      return { ...result, graphVersion: graphVersion() };
    }
    // Format-E-Decode VOR dem Gate: ein Parse-Fehler ist ein Block-Verdict,
    // kein Transport-Crash — der Autor bekommt die Codec-Meldung als Violation.
    let commands: MutateCommand[];
    // CR-GC-321: der stille `name = uid`-Fallback wird laut (`nameWarning`).
    let nameWarning: string | undefined;
    try {
      const decoded = formatEToCommands({ bestand: harness.getGraph(), text: input.formatE });
      commands = decoded.commands;
      nameWarning = nameWarningFor(decoded.unnamed);
    } catch (err) {
      const result = blocked('STRUCT', err instanceof Error ? err.message : String(err));
      // CR-GC-286: der Decode-Fehler ist eine Rejection wie jede andere —
      // ohne Audit reißt die F2-Kette (early return war der unauditierte Pfad).
      // ITEM-2026-604: im Probelauf ist er eine PROBE (validate), wie jedes andere dryRun-Verdict —
      // sonst zaehlt eine geblockte Best-of-N-Probe als Schreibversuch.
      if (input.dryRun) await recordPreview(input.consumerId, result, [], skill);
      else await recordAudit({ consumerId: input.consumerId, result, commands: [], stamps: { skill } });
      return { ...result, graphVersion: graphVersion() };
    }
    const ergebnisse = gesetzteErgebnisse(harness.getGraph(), commands);
    if (ergebnisse.length > 0) {
      const result = blocked('ERGEBNIS', `graph_mutate setzt kein Ergebnisfeld (result, ranAt, evidence) neu oder anders; das schreibt graph_test_ingest: ${ergebnisse.join('; ')}. Unveraendert mitschicken oder weglassen.`);
      if (input.dryRun) await recordPreview(input.consumerId, result, [], skill);
      else await recordAudit({ consumerId: input.consumerId, result, commands: [], stamps: { skill } });
      return { ...result, graphVersion: graphVersion() };
    }
    const stale = await occReject(input.consumerId, input.baseVersion, commands, skill);
    if (stale) return stale;
    // steeringDelta (CR-GC-289): Vorher-Snapshot des STEERING-Katalogs
    // (evaluateAllRules inkl. ND + computeReadiness — der Raum, in dem
    // graph_generate den Fokus wählt) — NUR im dryRun-Zweig: der Apply-Pfad
    // bewegt die graphVersion, der Nachher-Zustand ist dort per
    // graph_readiness lesbar; die Doppel-Evaluierung pro echtem Write wäre
    // reine Kostenstelle ohne Konsument (Entscheidung dokumentiert im CR).
    // CR-GC-786: ein Messweg. Altbestand ausserhalb des Element-Vertrags ist ein Befund (R-08) auf
    // beiden Seiten des Deltas, kein Grund, die Probe einer Migration ohne Steuerwert zu lassen.
    const steeringBefore = input.dryRun ? takeSteeringSnapshot({ graph: harness.getGraph(), policy: harness.getMetricPolicy() }) : null;
    // respondsTo-Baseline (CR-GC-434) — NUR auf dem Apply-Pfad: der Preview
    // trägt keine Stempel. Eine evaluateRules-Messung vor dem Gate; die
    // Nachher-Seite fällt nur bei success an (bei Rejection ist der Zustand
    // unverändert, das Delta wäre leer).
    const respondsBaseline = input.dryRun ? null : harness.evaluateRules();
    // L2: identical semantics — delegate straight to the gate, no bypass.
    // Cast: MCP transports deserialize commands as plain objects; harness.mutate()
    // validates internally via MutateCommandSchema.
    // CR-GC-778: die Berichte zum Zug rechnet diese Schicht aus dem Paar, das das Gate herausgibt.
    // CR-GC-790: `metricsAfter` nur im Probelauf, die geaenderten Zeilen der Kennzahlen danach —
    // im Probelauf der einzige Ort dafuer, nach dem Schreiben zeigt sie `graph_metrics`.
    const outcome = await harness.mutateWithStates({ commands, dryRun: input.dryRun, modus });
    // Ein geblockter Zug hat kein Paar und bleibt ohne Bericht.
    const bericht = outcome.states ? zugBericht({ ...outcome.states, policy: harness.getMetricPolicy(), probe: input.dryRun }) : {};
    const result = { ...outcome.result, ...bericht };
    if (input.dryRun) {
      // Der Gate-dryRun lässt den Applied-Zustand in-memory (CR-GC-234) —
      // GENAU JETZT messen (bei block hat das Gate schon zurückgerollt ⇒
      // Delta 0), dann die Working Copy restaurieren. Pure Messung, kein
      // Einfluss auf tier/success (CR-GC-274).
      const steeringAfter = takeSteeringSnapshot({ graph: harness.getGraph(), policy: harness.getMetricPolicy() });
      await harness.loadGraph();
      const preview = { ...result, steeringDelta: computeSteeringDelta({ before: steeringBefore!, after: steeringAfter }) };
      // Vorschlag→Verdict auditieren (F2) — der Preview trägt das steeringDelta.
      // Auditiert wird die VOLLE Fassung: der Audit-Trail ist Evidenz, nicht
      // Antwort-Budget. Gekürzt wird erst, was über die Leitung geht.
      await recordPreview(input.consumerId, preview, commands, skill);
      const previewOut = dropSilentAdvisories(input.violations === 'full' ? preview : summarizeViolations(preview));
      // CR-GC-321/REQ-N07: auch im Preview — sonst meldet der dryRun sauber
      // und der Apply verliert die Namen.
      return { ...previewOut, graphVersion: graphVersion(), ...(nameWarning ? { nameWarning } : {}) };
    }
    // CR-GC-434: die Gate-Pfad-Stempel — welche Alt-Violations der Batch
    // schloss (gemessenes Vorher/Nachher-Delta) und ob er ein von
    // graph_suggest gelieferter Template-Edit war.
    // Nachher-Messung einmal, nur bei Anwendung: sie speist respondsTo UND den Bindungsreport.
    const afterAll = result.success ? harness.evaluateRules() : null;
    await recordAudit({ consumerId: input.consumerId, result, commands, stamps: {
      respondsTo: afterAll ? resolvedViolations(respondsBaseline!, afterAll) : [],
      editSource: ctx.classifyEditSource(commands),
      skill,
      // CR-GC-1072: was der Zug berührt hat, aus dem Paar des Gates — der Leser der OCC-Ablehnung rechnet nicht nach.
      states: outcome.states,
    } });
    const out = dropSilentAdvisories(input.violations === 'full' ? result : summarizeViolations(result));
    // CR-GC-1169: die offenen Punkte fahren fuer den AGENTEN mit (Gummibandsteuerung) — aufschieben darf er sie,
    // uebergehen nicht. Nichts davon geht ins Eingabefeld. Nur nach Anwendung; bei Ablehnung ist das Urteil der Kanal.
    let offenePunkte = {};
    if (result.success) {
      offenePunkte = {
        offenePunkte: offenePunkteNachAnwendung({
          graph: harness.getGraph(), policy: harness.getMetricPolicy(), threshold: harness.getFocusThreshold(),
          repoRoot: harness.getRepoRoot(), graphVersion: graphVersion(), gedaechtnis: sitzungsgedaechtnis(harness),
        }),
      };
    }
    return {
      ...out,
      graphVersion: graphVersion(),
      ...(input.baseVersion === undefined ? { occWarning: OCC_WARNING } : {}),
      ...(nameWarning ? { nameWarning } : {}),
      ...(afterAll ? refsReport(respondsBaseline!, afterAll) : {}),
      ...offenePunkte,
    };
  } });
  // CR-GC-985: die Antwort quert die Grenze zum Agenten — der Erzeuger prueft sie (RC-04). Zurueck geht das
  // Original, keine geparste Kopie; ein Bruch wirft, statt als gueltige Antwort durchzugehen.
  GraphMutateAnswerSchema.parse(answer);
  return answer;
}

/** SCHEMA-graph-merge-antwort: der Bericht des Nachspielens und die Version danach. */
export const GraphMergeAnswerSchema = z.object({ ...MergeReportSchema.shape, graphVersion: z.number().int() });
export type GraphMergeAnswer = z.infer<typeof GraphMergeAnswerSchema>;

/** SCHEMA-graph-reseed-antwort: was aus der committeten Datei neu geladen wurde. */
export const GraphReseedAnswerSchema = z.object({ reseeded: z.literal(true), nodes: z.number(), edges: z.number() });
export type GraphReseedAnswer = z.infer<typeof GraphReseedAnswerSchema>;

export function bindWriteTools(ctx: ToolContext) {
  const { harness, graphVersion, recordAudit, recordPreview, serializeToolWrite, occReject } = ctx;


  // -------------------------------------------------------------------------
  // WRITE tools — gate symmetry (L2): delegate to harness.mutate(), no bypass
  // -------------------------------------------------------------------------

  const graph_mutate = {
    name: 'graph_mutate',
    description:
      'The ONE write path: apply a `formatE` block through the Apply-Gate. It carries adds, ' +
      'deletes, updates and merges alike (CR-GC-627). `dryRun:true` returns the full verdict ' +
      'without applying (see `graph_help({token:"graph_mutate"})`). Pass the `graphVersion` of your last read as `baseVersion` — a stale base is ' +
      'rejected with the delta since. Command signatures come back in the SCHEMA-01 error. ' +
      'Only graph_test_ingest writes testRefs results. `offenePunkte` in the result are for you: defer a point, never ignore it (CR-GC-1169).',
    inputSchema: GraphMutateInputSchema,
    // Die Eingabe kommt geparst aus dem Register (CR-GC-866); ein Schema-Fehler endet dort,
    // vor dem Gate — ueber MCP wie beim direkten Aufruf.
    handler: (eingabe) => mutiereAmGate({ ctx, eingabe, modus: 'normal' }),
  } satisfies MCPTool<typeof GraphMutateInputSchema, GraphMutateAnswer>;

  const graph_merge = {
    name: 'graph_merge',
    description:
      "Replay a BRANCH's command log onto this store — the semantic rebase for parallel worktrees " +
      '(CR-GC-234). `log` is the branch worktree\'s .graphcode/audit.jsonl; every batch it applied after ' +
      '`sinceVersion` (the shared fork point) runs again through the Apply-Gate, and conflicts come back ' +
      'per batch. dryRun:true previews with graph and log untouched. NOT the node merge: to fold a ' +
      'duplicate node into another, send graph_mutate a Format-E line under "## Merges": ' +
      '`M source + target` (the target absorbs the source).',
    inputSchema: GraphMergeInputSchema,
    async handler(input) {
      const log = isAbsolute(input.log) ? input.log : join(harness.getRepoRoot(), input.log);
      return serializeToolWrite({ body: async () => {
        // CR-GC-434: respondsTo per replayed batch — the batches are sequential, so
        // each batch's before-state is the previous batch's after-state. editSource
        // stays ABSENT: the batch was authored on the branch, this session cannot
        // know whether a template produced it (absence = not recorded, never a guess).
        let mergeBaseline = input.dryRun ? null : harness.evaluateRules();
        const report = await replayBranchLog({
          harness,
          zweig: { log, sinceVersion: input.sinceVersion },
          dryRun: input.dryRun,
          // Real merge: every replayed batch lands in the TARGET's durable log like
          // any gated write (applied → version++, conflicted → logged rejected).
          // A dry run records NOTHING (byte-identical log guarantee).
          onBatchResult: input.dryRun
            ? undefined
            : async (result: MutateResult, commands: MutateCommand[], states: GateOutcome['states']) => {
                const after = harness.evaluateRules();
                await recordAudit({ consumerId: input.consumerId, result, commands, stamps: {
                  respondsTo: result.success ? resolvedViolations(mergeBaseline!, after) : [],
                  states,
                } });
                mergeBaseline = after;
              },
        });
        // Dry run: the gate's dryRun mode accumulated the preview in the in-memory
        // working copy — restore it from the (untouched) disk store.
        if (input.dryRun) await harness.loadGraph();
        const antwort = { ...report, graphVersion: graphVersion() };
        GraphMergeAnswerSchema.parse(antwort);
        return antwort;
      } });
    },
  } satisfies MCPTool<typeof GraphMergeInputSchema, GraphMergeAnswer>;

  // RESEED tool — re-sync the live store to the committed SSOT (CR-GC-203 item 4).
  // In-process clear+reimport behind the single writer; replaces the corrupting
  // stop-server → rm .graphcode/kuzu → restart dance.

  const graph_reseed = {
    name: 'graph_reseed',
    description:
      'Re-sync the live store to the committed SSOT JSON (CR-GC-203 item 4). The single-writer owner ' +
      'clears the store IN-PROCESS (DETACH DELETE through the open handle) then re-imports the committed ' +
      'graph — replacing the stop-server → rm .graphcode/kuzu → restart dance, which corrupts the store ' +
      'when the file is removed under a live handle. DISCARDS un-exported gate mutations; pairs with the ' +
      'export drift guard. Single-writer; no direct Kuzu access.',
    inputSchema: GraphReseedInputSchema,
    async handler(raw) {
      const input = GraphReseedInputSchema.parse(raw);
      const { nodes, edges } = await harness.reseed({ relPath: input.path });
      const antwort = { reseeded: true as const, nodes, edges };
      GraphReseedAnswerSchema.parse(antwort);
      return antwort;
    },
  } satisfies MCPTool<typeof GraphReseedInputSchema, GraphReseedAnswer>;

  return { graph_mutate, graph_merge, graph_reseed } satisfies MCPToolRegistry;
}
