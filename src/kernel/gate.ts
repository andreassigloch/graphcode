/**
 * gate.ts — der Apply-Gate-Ablauf (FCHAIN-apply-gate, CR-GC-504).
 *
 * Schema-Pruefung, Pre-Commit-Hooks, Batch auf einem Kandidaten, Delta-Regeln (nur neue
 * error-Befunde blocken), Typ-Guard vor dem Persistieren, Advisories, Uebergabe an den
 * GraphStore, Post-Apply-Hooks. Aus harness.ts herausgeloest, damit die Fassade
 * (Konfiguration, Lese-Abfragen, Schreib-Serialisierung O3) und das Urteil getrennt lesbar
 * sind; harness.ts lag nach CR-GC-503 noch bei 607 Zeilen.
 *
 * Das Gate haelt keinen Zustand: es liest die Arbeitskopie beim GraphStore und uebergibt ihm
 * einen angenommenen Kandidaten. Serialisiert wird es vom Aufrufer (GraphCodeHarness.mutate).
 *
 * @author andreas@siglochconsulting
 */
import { existsSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { readTestRefs } from '@sigloch/contracts/se';
import { GraphSchema, type Graph, type GraphNode, type OntologyDescriptor, type RuleViolation as CoreRuleViolation, type DefaultRuleEngine } from '@sigloch/graph-api-core';
import { z } from 'zod';
import { MutateCommandSchema, MutateResultSchema, RuleViolationsSchema, RuleViolationSchema, type MutateCommand, type MutateResult, type RuleViolation } from '@sigloch/contracts/harness';
import { runPreCommitHooks, type HookSystem } from './hooks.js';
import type { GraphStore } from './graph-store.js';
import { entwurfAus } from './apply-commands.js';
import { setExportPending } from './export-marker.js';
import { blocktAmGate, GateModusSchema } from './gate-modus.js';

export interface GateDeps {
  readonly store: GraphStore;
  readonly engine: DefaultRuleEngine;
  /** The SE descriptor the engine was built from — its node/edge types feed the pre-persist guard. */
  readonly descriptor: OntologyDescriptor;
  readonly hooks: HookSystem;
  /** Repo root for the export-pending drift marker (CR-GC-217). */
  readonly repoRoot: string;
}

const normalisiere = (file: string): string => file.replace(/\\/g, '/').replace(/^\.\//, '');
const istDatei = (pfad: string): boolean => {
  try {
    return statSync(pfad).isFile();
  } catch {
    return false;
  }
};

/** Das Urteil und, bei einem angenommenen Zug, der Stand davor und danach (CR-GC-778). */
export const GateOutcomeSchema = z.object({
  result: MutateResultSchema,
  states: z.object({ before: GraphSchema, after: GraphSchema }).nullable(),
});
export type GateOutcome = z.infer<typeof GateOutcomeSchema>;

/**
 * SCHEMA-regellauf-anfrage: die Regel-Engine und der Stand, den sie beurteilen soll (CR-GC-1251).
 * Die Engine ist ein Griff; genannt ist, was der Lauf von ihr braucht.
 */
export const RegellaufAnfrageSchema = z.object({
  engine: z.object({
    evaluate: z.function({
      input: [z.any()],
      output: z.array(
        z.object({
          ruleId: z.string(),
          ruleName: z.string(),
          severity: z.enum(['error', 'warning', 'info']),
          message: z.string(),
          elementId: z.string().optional(),
          fixHint: z.string().optional(),
          context: z.unknown().optional(),
        }),
      ),
    }),
  }),
  graph: GraphSchema,
});

/** SCHEMA-regellauf-antwort: die Befunde eines Regellaufs in der Form der Harness. */
export const RegellaufAntwortSchema = z.array(RuleViolationSchema);

/**
 * SCHEMA-gate-anfrage: EIN Zug an das Gate (CR-GC-1251). `basis` gesetzt (CR-GC-1044) = Probezug gegen
 * diesen Stand: Stand und Regelbasis kommen von dort, die Arbeitskopie bleibt unberührt — es gibt nichts
 * wiederherzustellen. Dasselbe Urteil wie ohne `basis`; nur die Regelbasis wird nicht je Zug neu
 * gerechnet. Setzt `dryRun` voraus.
 */
export const GateAnfrageSchema = z.object({
  commands: z.array(MutateCommandSchema),
  dryRun: z.boolean().optional(),
  basis: z.object({ snapshot: GraphSchema, baselineKeys: z.object({ has: z.function({ input: [z.string()], output: z.boolean() }) }) }).nullable().optional(),
  modus: GateModusSchema.optional(),
});

/**
 * Der Gate-Katalog auf einem Graphen — maps graph-api-core RuleViolation to the contracts harness
 * RuleViolation. Eine Funktion fuer das Gate und fuer den Verlauf ueber alte Staende (CR-GC-946):
 * ein Stand wird mit derselben Abbildung beurteilt wie der Live-Stand.
 */
export function gateViolations({ engine, graph }: z.infer<typeof RegellaufAnfrageSchema>): RuleViolation[] {
  return engine.evaluate(graph).map((v: CoreRuleViolation) => ({
    ruleId: v.ruleId,
    severity: v.severity,
    message: v.message,
    elementId: v.elementId,
    // CR-GC-203 item 1: stop flattening — surface fix_hint + candidate_targets so
    // rules_get_violations({scope:"all"}) hand the agent an actionable violation.
    fixHint: v.fixHint,
    context: v.context,
  }));
}

/**
 * Der Stand, gegen den ein Zug urteilt, samt den Funden, die schon in ihm stehen (CR-GC-1044).
 * Die Funde zu berechnen kostet eine volle Regelauswertung; urteilen mehrere Probezüge über
 * DENSELBEN Stand, entsteht sie einmal.
 */
export interface Basis {
  readonly snapshot: Graph;
  readonly baselineKeys: Pick<Set<string>, 'has'>;
}

export class Gate {
  constructor(private readonly deps: GateDeps) {}

  /** Der aktuelle Stand der Arbeitskopie mit seiner Regelbasis (eine Regelauswertung). */
  basis(): Basis {
    const snapshot = this.deps.store.current();
    return { snapshot, baselineKeys: new Set(this.evaluate(snapshot).map(violationKey)) };
  }

  /**
   * Urteilen und speichern (CR-GC-778). Neben dem Urteil gibt das Gate den Stand davor und danach
   * heraus — das Paar, aus dem ein Aufrufer berichten kann (`measure/zug-bericht.ts`). Ein
   * geblockter Zug hat kein Paar: der Kandidat ist verworfen, es gibt nichts zu berichten.
   */
  async apply({ commands, dryRun = false, basis = null, modus = 'normal' }: z.infer<typeof GateAnfrageSchema>): Promise<GateOutcome> {
    if (basis && !dryRun) throw new Error('Gate.apply: eine Basis gilt nur für einen Probezug (dryRun)');
    // Step 0 — shape validation (CR-GC-239). MCP transports hand commands over as
    // plain JSON; a shape typo (`op:"add_node"`, flat fields) must never pass the
    // gate as a silent no-op with success:true. Parse EVERY command against the
    // contracts schema; any failure blocks the whole batch (no graphVersion bump,
    // audit records result:"rejected" — both derive from success:false).
    const schemaViolations: RuleViolation[] = [];
    const parsedCommands: MutateCommand[] = [];
    commands.forEach((cmd, i) => {
      const parsed = GateAnfrageSchema.shape.commands.element.safeParse(cmd);
      // CR-GC-524: Zod STRIPS unknown keys. `{op:'update-node', node:{uid, realRef}}` — the
      // shape one writes after reading the flattened export — parsed clean, applied nothing,
      // and reported success + graphVersion bump. A field the schema does not know is a
      // shape error, not a silent drop.
      const extra = parsed.success ? unknownKeys(cmd) : [];
      if (parsed.success && extra.length === 0) {
        parsedCommands.push(parsed.data);
        return;
      }
      const detail = parsed.success
        ? `unknown field(s) ${extra.join(', ')} — node fields other than uid/type/name/description belong under node.attributes ` +
          '(the export flattens attributes onto the node; the gate does not)'
        : parsed.error.issues.map((iss) => `${iss.path.join('.') || '(root)'}: ${iss.message}`).join('; ');
      schemaViolations.push({
        ruleId: 'SCHEMA-01',
        severity: 'error',
        message: `command[${i}] does not match MutateCommandSchema — ${detail}`,
        // CR-GC-686: the hint leads with the preferred path. Format-E never produces a shape
        // error, so the JSON shapes stay for the one op it lacks (update-edge) and for repair.
        fixHint:
          'Prefer formatE over commands: node ops (+ add, ~ patch, - delete) go under "## Nodes" + ' +
          '"### <TYPE>" (e.g. "+ REQ-x|text [__name:Name]", "~ FUNC-x" + "@realRef {…}"); edges under ' +
          '"## Edges" ("+ A -verify-> B", "- A -verify-> B"); merges under "## Merges" ("M source + target"). ' +
          "Only update-edge needs commands. Canonical command shapes: {op:'add-node'|'update-node', node:{uid,type,name,description?,attributes?}} · " +
          "{op:'delete-node', uid} · {op:'add-edge', edge:{sourceId,targetId,edgeType,attributes?}} · " +
          "{op:'delete-edge', edge:{sourceId,targetId,edgeType}} · " +
          "{op:'update-edge', edge:{sourceId,targetId,edgeType}, set:{edgeType?|flip?|attributes?}} · " +
          "{op:'merge-nodes', sourceUid, targetUid}",
      });
    });
    // CR-GC-786: no local element-contract check here any more (was Step 0b, `SCHEMA-02`). A value
    // outside the contract is a finding of rule R-08 (contracts 12.5, CR-SM-411), judged in step 3
    // like every other rule: a move that introduces one is blocked, legacy data on an untouched
    // element is not new and never freezes the node.
    if (schemaViolations.length > 0) {
      const result: MutateResult = {
        success: false,
        appliedCommands: 0,
        mutations: 0,
        violations: schemaViolations,
        confidence: 0,
        tier: 'block',
      };
      if (!dryRun) await this.deps.hooks.runPostApplyHooks(result);
      return { result, states: null };
    }
    commands = parsedCommands; // normalized: schema defaults (attributes: {}) applied

    // Step 1 — pre-commit.
    const preResults = await runPreCommitHooks({ hooks: this.deps.hooks, commands });
    const blockedBy = preResults.find((r) => r.block);
    if (blockedBy) {
      const result: MutateResult = {
        success: false,
        appliedCommands: 0,
        mutations: 0,
        violations: [
          { ruleId: 'pre-commit', severity: 'error', message: blockedBy.message ?? 'blocked by pre-commit hook' },
        ],
        confidence: 0,
        tier: 'block',
      };
      if (!dryRun) await this.deps.hooks.runPostApplyHooks(result);
      return { result, states: null };
    }

    // Step 2 — apply to a CANDIDATE copy (CR-GC-503) + a pre-mutation rule
    // baseline so the gate blocks only on violations THIS mutation introduces.
    // Pre-existing debt (e.g. 61 REQs still awaiting verification, R-01 error)
    // must not freeze the SSOT graph — otherwise no edit could ever land and
    // REQ-graph-is-ssot ("model changes via mutate") is impossible. Pre-existing
    // violations stay visible via evaluateRules()/readiness; they just don't gate.
    // The store's working copy stays untouched until the gate accepts — a block has
    // nothing to roll back.
    const { snapshot, baselineKeys } = basis ?? this.basis();
    const { graph: candidate, delta } = entwurfAus({ graph: snapshot, commands });

    // Step 3 — evaluate, then keep only the violations this mutation introduced.
    const newViolations = this.evaluate(candidate).filter((v) => !baselineKeys.has(violationKey(v)));
    // CR-SM-353 / CR-GC-605: die Schwere IST die Gate-Wirkung — `error` blockt, ohne zweites
    // Flag. Der Einschalt-Schutz `gating: false` (CR-GC-312) war seit der Delta-Baseline oben
    // doppelt: nur NEU eingefuehrte Funde blocken, vorhandene nie.
    // CR-GC-1088: im Modus `import` blockt von den neuen error nur die Art `grammatik` (gate-modus.ts).
    const hasNewError = newViolations.some((v) => blocktAmGate(v, modus));

    // Step 3b — pre-persist type guard (CR-GC-205 Item 1). Trace-pair legality is
    // now R-18 and referential integrity is R-08 — both arrive via runRules() above
    // (one rule base, one enforcement), so the gate NO LONGER calls codec.validate()
    // for structural validity (the CR-GC-200 duplication is retired; codec.validate
    // stays only as the encode/import backstop for duplicate uids, which cannot arise
    // here since applyCommands upserts by uid). The single structural class no rule
    // covers is an UNKNOWN node/edge type, which would abort the Kuzu DDL mid-persist
    // (partial persist, in-memory != store). Guard it here, delta-semantics, so an
    // unknown type is rejected ATOMICALLY before persist.
    const baselineTypeErrors = new Set(this.unknownTypeErrors(snapshot));
    const newTypeErrors = this.unknownTypeErrors(candidate).filter((e) => !baselineTypeErrors.has(e));

    // Step 3c — CR-GC-1194: ein im Zug NEU gebundener testRef muss auf eine Datei zeigen; alte
    // Bindungen bleiben (Delta wie oben). Fehlt das Repo-Verzeichnis, ist das nicht zu pruefen: Warnung.
    const testRefs = this.neueTestRefDateien(snapshot, delta.upsertNodes);
    const repoDa = existsSync(this.deps.repoRoot);
    const fehlend = repoDa ? testRefs.filter((t) => !istDatei(join(this.deps.repoRoot, t.file))) : [];
    const ungeprueft: RuleViolation[] =
      !repoDa && testRefs.length > 0
        ? [{ ruleId: 'STRUCT', severity: 'warning', message: `nicht geprüft: Repo-Verzeichnis fehlt, ${testRefs.length} neue testRefs-Datei(en) ungeprüft (${testRefs.map((t) => `${t.uid}: ${t.file}`).join(', ')})` }]
        : [];
    const fehlendeDateien = fehlend.map((t) => `testRefs von ${t.uid} bindet neu die Datei ${t.file}, die es unter dem Repo nicht gibt`);

    if (hasNewError || newTypeErrors.length > 0 || fehlendeDateien.length > 0) {
      // Step 4 (BLOCK) — the candidate is dropped; working copy and store never saw it.
      const violations: RuleViolation[] = [
        ...newViolations,
        ...[...newTypeErrors, ...fehlendeDateien].map((message) => ({ ruleId: 'STRUCT', severity: 'error' as const, message })),
      ];
      const result: MutateResult = {
        success: false,
        appliedCommands: 0,
        mutations: 0,
        violations,
        confidence: 0,
        tier: 'block',
      };
      if (!dryRun) await this.deps.hooks.runPostApplyHooks(result);
      return { result, states: null };
    }

    // Step 4 (APPLY) — persist the delta to disk Kuzu. A dry run (CR-GC-234)
    // stops at the verdict: no persist, no drift marker — but the in-memory
    // working copy KEEPS the applied state for cumulative replay preview
    // (the caller restores it via loadGraph()).
    if (!basis) await this.deps.store.commit({ candidate, delta: dryRun ? null : delta });
    const mutations = delta.upsertNodes.length + delta.deleteNodes.length + delta.upsertEdges.length + delta.deleteEdges.length;
    // CR-GC-524: a batch that changed nothing leaves no drift — no marker, no re-export owed.
    if (!dryRun && mutations > 0) {
      // CR-GC-217: the live model now leads the committed snapshot. Leave the
      // single-writer-safe drift marker so the pre-commit hook blocks a commit until
      // graph_export re-materializes docs/graph/*.graph.json (each commit a graph
      // state that fits the code — REQ-graph-snapshot-per-commit).
      setExportPending(this.deps.repoRoot);
    }

    newViolations.push(...ungeprueft);
    const tier = newViolations.some((v) => v.severity === 'warning') ? 'suggest' : 'auto-apply';
    const result: MutateResult = {
      success: true,
      appliedCommands: commands.length,
      mutations,
      violations: newViolations,
      confidence: 1,
      tier,
    };

    // CR-GC-239 invariant: an applied batch that changed NOTHING is suspicious.
    // Shape errors block above, so the remaining causes are legitimate no-ops
    // (idempotent delete-edge, update-edge/merge-nodes on a vanished element) —
    // surface them on stderr (stdout is the MCP transport), don't fail.
    if (commands.length > 0 && result.mutations === 0) {
      console.error(`[graphcode] mutate: ${commands.length} command(s) applied with 0 mutations — all no-ops.`);
    }

    // Step 5 — post-apply hooks (skipped on a dry run: no phantom events).
    if (!dryRun) {
      const before = new Map(snapshot.nodes.map((n) => [n.uid, n.type]));
      const deletedTypes: Record<string, string> = {};
      for (const uid of delta.deleteNodes) {
        const type = before.get(uid);
        if (type !== undefined) deletedTypes[uid] = type;
      }
      await this.deps.hooks.runPostApplyHooks(result, { delta, deletedTypes });
    }

    // Step 6 — return. Die Berichte zum Zug (Architekturmass, Steuerwert, Dateiliste) rechnet der
    // Aufrufer aus dem Paar, nicht das Gate (CR-GC-778).
    return { result, states: { before: snapshot, after: candidate } };
  }

  /**
   * Pre-persist Kuzu-DDL guard (CR-GC-205 Item 1): node/edge types that the SE
   * ontology does not know would abort the persist transaction mid-DDL. Pair-
   * legality (R-18) and referential integrity (R-08) are engine rules; this is the
   * one structural class no rule covers, so the gate checks it before persist.
   */
  private unknownTypeErrors(graph: Graph): string[] {
    const errors: string[] = [];
    const nodeTypes = new Set(Object.keys(this.deps.descriptor.nodeTypes));
    const edgeTypes = new Set(Object.keys(this.deps.descriptor.edgeTypes));
    for (const n of graph.nodes) {
      if (!nodeTypes.has(n.type)) errors.push(`Unknown node type "${n.type}" for node "${n.uid}"`);
    }
    for (const e of graph.edges) {
      if (!edgeTypes.has(e.edgeType)) {
        errors.push(`Unknown edge type "${e.edgeType}" for edge "${e.sourceId}" → "${e.targetId}"`);
      }
    }
    return errors;
  }

  /**
   * CR-GC-1194: je geaendertem TEST die Dateien, die der Zug NEU bindet (Schluessel `file`; `./` und
   * `\\` normalisiert). `tool: manuell` ist ein Protokoll, keine Datei mit Faellen, und bleibt aussen vor.
   */
  private neueTestRefDateien(vorher: Graph, upserts: readonly GraphNode[]): Array<{ uid: string; file: string }> {
    const alt = new Map(vorher.nodes.map((n) => [n.uid, n]));
    const dateien = (n: GraphNode | undefined): Array<{ file: string; tool: string }> => {
      const read = n === undefined ? undefined : readTestRefs(n.attributes);
      return read?.state === 'bound' ? read.value.map((r) => ({ file: normalisiere(r.file), tool: r.tool })) : [];
    };
    const neu: Array<{ uid: string; file: string }> = [];
    for (const n of upserts) {
      if (n.type !== 'TEST') continue;
      const bekannt = new Set(dateien(alt.get(n.uid)).map((r) => r.file));
      for (const r of dateien(n)) {
        if (r.tool !== 'manuell' && !bekannt.has(r.file) && !neu.some((x) => x.uid === n.uid && x.file === r.file)) neu.push({ uid: n.uid, file: r.file });
      }
    }
    return neu;
  }

  /** Run the gate catalog against `graph`. */
  private evaluate(graph: Graph): RuleViolation[] {
    return gateViolations({ engine: this.deps.engine, graph });
  }
}


/**
 * Keys in `value` that the matching MutateCommandSchema option does not declare — walked
 * into nested objects (`node`, `edge`, `set`), never into records (`attributes` is free-form).
 * Empty when `value` is not a command shape at all (that case fails safeParse anyway).
 */
function unknownKeys(value: unknown): string[] {
  const op = (value as { op?: unknown } | null)?.op;
  const option = MutateCommandSchema.options.find((o) => o.shape.op.safeParse(op).success);
  return option ? extraKeys(option.shape, value, '') : [];
}

function extraKeys(shape: z.ZodRawShape, value: unknown, path: string): string[] {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return [];
  const out: string[] = [];
  for (const [k, v] of Object.entries(value)) {
    const at = path ? `${path}.${k}` : k;
    const field = shape[k];
    if (!field) out.push(at);
    else if (field instanceof z.ZodObject) out.push(...extraKeys(field.shape, v, at));
  }
  return out;
}

/** Stable identity of a violation, for diffing pre/post-mutation rule results. */
function violationKey(v: RuleViolation): string {
  return `${v.ruleId}::${v.elementId ?? ''}::${v.message}`;
}
