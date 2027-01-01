/**
 * tools/report.ts — read-only REPORTING tools (MOD-mcp-tools, CR-GC-256).
 *
 * The derived views on the governed graph: rules (rules_get_violations), audit (audit_trail /
 * audit_stats), readiness (graph_readiness), selective tests (graph_tests) and the authoring /
 * help surface (graph_help / graph_authoring_guide, in report-help.ts). All read-only — every number
 * here is derived from `harness.evaluateRules()` or the audit log, never stored.
 *
 * Size guard (CR-GC-256 §6): with nine tools this is the group that will hit the
 * 500-line limit first — the next reporting tool splits it, it does not grow.
 *
 * @author andreas@siglochconsulting
 */

import { sitzungsgedaechtnis } from '../loop/sitzungsgedaechtnis.js';
import { hinweisAus, UmbauHinweis } from '../loop/umbau-ausloeser.js';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { z } from 'zod/v4';
import type { Graph, GraphNode } from '@sigloch/graph-api-core';
import {
  readTestRefs,
  type TestRef,
  ALL_RULE_DEFS,
  type RuleStage,
  SteerSpace,
} from '@sigloch/contracts/se';
import { takeSteeringSnapshot } from '../kernel/measure/steering-snapshot.js';
import { summarizeReadiness, ReadinessReportSchema } from '@sigloch/graphcode-client';
import {
  evaluateAll,
  readinessOf,
  ruleCatalogs,
  stripViolationContext,
  FindingSchema,
  RuleCatalogsSchema,
  type Finding,
} from '../kernel/evaluation.js';
import { countByStage, groupViolations, type ViolationGroup } from '@sigloch/graphcode-client';
import { befundEinordnen } from '../kernel/measure/focus-set.js';
import { toOntologyGraph, CallCoverageSchema, ImportCoverageSchema } from '../kernel/conformance.js';
import { ModeMachineCoverageSchema } from '../kernel/mode-machines.js';
import { loadTargetProfile, intentCoverage, AnchorCoverageSchema } from '../loop/target-profile.js';
import { manuellWerkzeug, TestSelectionSchema, type TestSelection } from '../kernel/measure/test-selection.js';
import type { MCPTool, ToolPort } from '../kernel/tool-contract.js';
import { heldBackTraces, RejectedTraceSchema } from '../kernel/harness-import.js';
import { schneide, UmfangSchema } from '../kernel/measure/working-set.js';
import { verlaufAmRepo, VerlaufAmRepoEingabeSchema } from './verlauf-repo.js';
import { VerlaufSchema } from './verlauf.js';

// -------------------------------------------------------------------------
// Input schemas
// -------------------------------------------------------------------------

/**
 * Detailtiefe der Lese-Flächen (CR-GC-398) — WÖRTLICH derselbe Parameter, den
 * `graph_mutate` seit CR-GC-309 trägt. Anlass: sechsmal in einer Sitzung ist ein
 * Tool-Result übergelaufen (750–850 KB bei 667 Knoten), weil `context` mit seinen
 * candidate_targets den Löwenanteil der Bytes stellt und die Lese-Tools als
 * einzige keine Projektion hatten.
 */
const detailField = z
  .enum(['summary', 'full', 'grouped'])
  .default('grouped')
  // CR-GC-1057: Standard `grouped` (Entscheidung des Autors 2026-12-02; 98 von 100 Aufrufen hatten `full`
  // überschrieben). Die frühere Zusage aus CR-GC-309 (Standard `full`) ist damit abgelöst.
  .describe(
    'grouped (Default): EINE Gruppe ' +
      'je ruleId mit stage, count, message, fixHint und bis zu 10 elementIds (`elementIdsOmitted` zählt ' +
      'den Rest), in Arbeitsreihenfolge (Fehler, dann nach stage); `total` bleibt die Zahl der Verstöße. ' +
      'full: jedes Finding ungekürzt inkl. `context` (candidate_targets) — auf großen Modellen sehr groß. ' +
      'summary: ohne `context`, ein Eintrag je Verstoß.',
  );

/** Die drei Projektionen EINER Ergebnisliste (CR-GC-398 + CR-GC-411). */
type Detail = 'summary' | 'full' | 'grouped';

/**
 * Eine Gruppe mit der Stufe ihrer Regel (CR-GC-750) — `stage` aus `ALL_RULE_DEFS` (1–12 oder
 * `'immer'`), fehlt bei einer Regel, die der Katalog nicht kennt.
 */
export type ViolationGroupWithStage = ViolationGroup & { stage?: RuleStage; /** CR-GC-1053: abgenommene Befunde der Gruppe; fehlt bei 0. */ acceptedCount?: number };
/** Ein Befund, dessen Regel abnehmbar ist und den sein Traeger abgenommen hat (CR-GC-1053): `accepted: true`. */
export type MarkedFinding = Finding & { accepted?: true };
const STAGE_OF = new Map(ALL_RULE_DEFS.map((r) => [r.id, r.stage]));
const SCHWERE: Record<string, number> = { error: 0, warning: 1, info: 2 };

/**
 * Die Gruppen in ARBEITSREIHENFOLGE (CR-GC-750): Fehler zuerst (sie sperren jeden weiteren
 * Schreibzug), dann nach Stufe — frueheste zuerst, derselbe Rang wie beim Schritt (`befundEinordnen`) —,
 * in einer Stufe die haeufigste Regel (die Ordnung, in der `groupViolations` liefert; der Sort ist
 * stabil). `se:close-violations` arbeitet die Liste so ab, wie sie kommt; die Reihenfolge stand dort
 * als Prosa und wich damit vom Katalog ab, sobald eine Regel die Stufe wechselte.
 */
function inArbeitsreihenfolge(groups: ViolationGroup[], acceptedByRule: ReadonlyMap<string, number>, rangDer: ReadonlyMap<string, number>): ViolationGroupWithStage[] {
  return groups
    .map((g): ViolationGroupWithStage => {
      const stage = STAGE_OF.get(g.ruleId);
      const acceptedCount = acceptedByRule.get(g.ruleId);
      return { ...g, ...(stage === undefined ? {} : { stage }), ...(acceptedCount ? { acceptedCount } : {}) };
    })
    .sort((a, b) => (SCHWERE[a.severity] ?? 3) - (SCHWERE[b.severity] ?? 3) || rangDer.get(a.ruleId)! - rangDer.get(b.ruleId)!);
}

export const RulesGetViolationsInputSchema = z.object({
  severity: z.enum(['error', 'warning', 'info']).optional(),
  detail: detailField,
  scope: z
    .enum(['session', 'all'])
    .default('session')
    .describe(
      'session: was diese Sitzung schrieb. all: ganzes Modell plus import-/callCoverage.',
    ),
});

export const GraphReadinessInputSchema = z.object({
  detail: z
    .boolean()
    .default(false)
    .describe(
      'false (default) = summary: scores + counts + violationsByRule only (stays within the MCP ' +
        'result limit on a fully-red graph). true = full raw violations + each gate’s blocking/open lists.',
    ),
  verlauf: z.number().int().min(1).max(1000).optional().describe('Last N committed states, each measured (no RC).'),
});


export const GraphTestsInputSchema = z.object({
  changeSet: z
    .array(z.string())
    .min(1)
    .describe('Changed node uids (e.g. git-diff → graph). The roots of the blast-radius.'),
  depth: z
    .number()
    .int()
    .nonnegative()
    .default(1)
    .describe('Impact traversal depth per changed node (same semantics as graph_impact).'),
});

// -------------------------------------------------------------------------
// Binding
// -------------------------------------------------------------------------

/**
 * Projektion der EINEN Ergebnisliste — nie eine zweite Erhebung (CR-GC-398).
 * `grouped` (CR-GC-411) delegiert an die SSOT-Aggregation aus
 * @sigloch/graphcode-client, dieselbe, die das gve-Dashboard rendert — kein
 * zweiter Gruppierungspfad in der Familie. Dazu je Gruppe die Stufe, in Arbeitsreihenfolge (CR-GC-750).
 */
const project = (findings: MarkedFinding[], detail: Detail, rangDer: ReadonlyMap<string, number>): MarkedFinding[] | ViolationGroupWithStage[] => {
  if (detail === 'full') return findings;
  if (detail === 'grouped') {
    const acceptedByRule = new Map<string, number>();
    for (const f of findings) if (f.accepted) acceptedByRule.set(f.ruleId, (acceptedByRule.get(f.ruleId) ?? 0) + 1);
    return inArbeitsreihenfolge(groupViolations(findings), acceptedByRule, rangDer);
  }
  return stripViolationContext(findings).map((f, i) => (findings[i]!.accepted ? { ...f, accepted: true as const } : f));
};

/**
 * CR-GC-1053: abgenommene Befunde markieren und getrennt zaehlen — dieselbe Bedingung wie die
 * Fokusmenge (`befundEinordnen`). `open + accepted` ist die Zahl der gelieferten Befunde.
 */
const trenne = (graph: Graph, findings: Finding[]): { marked: MarkedFinding[]; open: number; accepted: number; rangDer: Map<string, number> } => {
  const einordnung = befundEinordnen({
    og: toOntologyGraph(graph),
    violations: findings.map((f) => ({ rule_id: f.ruleId, element_id: f.elementId ?? '', severity: f.severity })),
  });
  const marked = findings.map((f, i): MarkedFinding => (einordnung[i]!.abgenommen ? { ...f, accepted: true } : f));
  const accepted = marked.filter((f) => f.accepted).length;
  return { marked, open: marked.length - accepted, accepted, rangDer: new Map(findings.map((f, i) => [f.ruleId, einordnung[i]!.rang])) };
};

/** Ein Befund in der Antwort: wie im Regellauf; `source` fehlt, wo der Familienbericht es nicht nennt. */
const BefundSchema = z.object({ ...FindingSchema.shape, accepted: z.literal(true).optional() });

/** Eine Regelgruppe (`ViolationGroup` aus dem Client) mit Stufe und Zahl der Abnahmen. */
const BefundGruppeSchema = z.object({
  ruleId: z.string(),
  severity: z.enum(['error', 'warning', 'info']),
  count: z.number(),
  message: z.string(),
  fixHint: z.string().optional(),
  elementIds: z.array(z.string()),
  elementIdsOmitted: z.number(),
  stage: z.union([z.number(), z.literal('immer')]).optional(),
  acceptedCount: z.number().optional(),
});

/** SCHEMA-rules-get-violations-antwort: die Arbeitsliste mit Zählern, Umfang und Reichweite. */
export const RulesGetViolationsAnswerSchema = z.object({
  violations: z.union([z.array(BefundSchema), z.array(BefundGruppeSchema)]),
  total: z.number(),
  /** CR-GC-1053: von den gelieferten Befunden ohne / mit Abnahme; Summe = `total`. */
  open: z.number(),
  accepted: z.number(),
  skipped: z.array(z.string()),
  notInGate: z.array(z.string()),
  umfang: UmfangSchema,
  /** CR-GC-1060: nur bei `scope: "all"`. */
  importCoverage: ImportCoverageSchema.nullable().optional(),
  callCoverage: CallCoverageSchema.nullable().optional(),
  modeCoverage: ModeMachineCoverageSchema.nullable().optional(),
  /** CR-GC-934: ein Befund einer Regel mit Zug ist offen — weiter mit graph_suggest; null sonst. */
  umbau: UmbauHinweis.nullable(),
});
export type RulesGetViolationsAnswer = z.infer<typeof RulesGetViolationsAnswerSchema>;

const BerichtBefundSchema = z.object({ ...FindingSchema.shape, source: FindingSchema.shape.source.optional() });

/**
 * SCHEMA-graph-readiness-antwort: der Bericht des Clients (`ReadinessReportSchema`) und die Blöcke, die der
 * Host dazulegt (CR-GC-1255).
 */
export const GraphReadinessAnswerSchema = z.object({
  ...ReadinessReportSchema.shape,
  violations: z.array(BerichtBefundSchema),
  marks: z.array(z.object({ ...ReadinessReportSchema.shape.marks.element.shape, holding: z.array(BerichtBefundSchema) })),
  /** CR-GC-757: Befunde je Stufe (1–12, dann `immer`). Keine Prozentzahl, kein Nenner. */
  stages: z.array(z.object({ name: z.string(), findings: z.number() })),
  /** CR-GC-537: der Steuerungsraum aus se-engines `steerTerms`/`steerScore`. */
  steer: SteerSpace,
  /** CR-GC-613: was die Sitzung angefasst hat; die Zahlen bleiben global. */
  umfang: UmfangSchema,
  graphVersion: z.number(),
  /** CR-GC-295: je bestätigtem Anker, ob er adressiert ist; null ohne Anker. Nie ein Gate-Blocker. */
  intentCoverage: z.array(AnchorCoverageSchema).nullable(),
  /** CR-GC-489/846/1090: die Reichweite neben dem Urteil; null, wenn die Konformanz nicht lief. */
  importCoverage: ImportCoverageSchema.nullable(),
  callCoverage: CallCoverageSchema.nullable(),
  modeCoverage: ModeMachineCoverageSchema.nullable(),
  /** CR-GC-398/428: nicht ausgewertete Regeln als `rule:<id>`. Leer = vollständig. */
  skipped: z.array(z.string()),
  catalogs: RuleCatalogsSchema,
  /** CR-GC-532: committete Kanten, die kein Muster zulässt und die der Store nicht hält. */
  heldBackTraces: z.array(RejectedTraceSchema),
  /** CR-GC-946: nur mit Eingabe `verlauf`. */
  verlauf: VerlaufSchema.optional(),
});
export type GraphReadinessAnswer = z.infer<typeof GraphReadinessAnswerSchema>;

export function bindRulesGetViolations(ctx: ToolPort) {
  const { harness, graphVersion, arbeitsmenge } = ctx;

  return {
    name: 'rules_get_violations',
    description:
      'The work list: what is broken, each finding with its `fixHint` and candidate targets. Take it ' +
      'to REPAIR. `scope` session (default): uids this session WROTE, `umfang` counts the rest; ' +
      'all: whole model, plus what the judgement could not see: `skipped` (not evaluated), ' +
      '`notInGate` (not in the gate catalog), `importCoverage`, `callCoverage`, `modeCoverage`. ' +
      '`total` counts only the evaluated rules; reading it without `skipped` treats a partial ' +
      'figure as a complete one. `graph_help({token:"rules_get_violations"})` explains the layers.',
    inputSchema: RulesGetViolationsInputSchema,
    async handler(raw) {
      const input = RulesGetViolationsInputSchema.parse(raw);
      const ev = evaluateAll(harness);
      const matched = input.severity
        ? ev.findings.filter((v) => v.severity === input.severity)
        : ev.findings;
      /*
       * CR-GC-613 — die Antwort geht vorgabeweise ueber die ARBEITSMENGE der Sitzung.
       *
       * Gemessen im Code-Test (Lauf gefuehrt-1): ein `{severity:'warning'}` lieferte 32.630
       * Zeichen — alle Warnungen des Systems, vor allem R-19/R-20 der SECHS nicht beauftragten
       * Module. Die Antwort war sachlich richtig und beantwortete eine weitere Frage als die
       * gestellte; der Beleg, dass sie nicht abgearbeitet wurde, steht im Lauf: danach schrieb
       * der Agent EINEN Satz und exportierte.
       *
       * Der Rest faellt nicht weg, er wird zur ZAHL (`umfang.ausserhalb`). Ein Gate, das ohne
       * Abdeckung gruen meldet, ist schlimmer als keins.
       */
      // CR-GC-1060: `all` schneidet mit der leeren Arbeitsmenge — derselbe Weg, `umfang` = ganzes Modell.
      const menge = input.scope === 'all' ? { uids: [], zuege: 0 } : await arbeitsmenge();
      const schnitt = schneide({ elemente: matched.map((v) => v.elementId ?? null), arbeitsmenge: menge });
      const genommen = schnitt.genommen.map((i) => matched[i]);
      const { umfang } = schnitt;
      // `total` ist die Zahl der VERSTÖSSE, nie der Gruppen — auch bei
      // detail:'grouped' (CR-GC-411): die gefilterte Grundgesamtheit ist die
      // Aussage, die Projektion ändert nur ihre Darstellung. Seit CR-GC-613 zaehlt sie die
      // GELIEFERTEN — was ausserhalb liegt, steht in `umfang.ausserhalb`, nie doppelt.
      const t = trenne(harness.getGraph(), genommen);
      const antwort = {
        violations: project(t.marked, input.detail, t.rangDer),
        total: genommen.length,
        open: t.open,
        accepted: t.accepted,
        umfang,
        skipped: ev.skipped,
        notInGate: ev.notInGate,
        ...(input.scope === 'all' ? { importCoverage: ev.importCoverage, callCoverage: ev.callCoverage, modeCoverage: ev.modeCoverage } : {}),
        // CR-GC-934: ueber das ganze Modell, nicht die Arbeitsmenge — ein Umbau-Zug ist nie lokal.
        umbau: hinweisAus({ befunde: ev.findings, graphVersion: graphVersion(), letzterAufruf: sitzungsgedaechtnis(harness).suggestAufruf }),
      };
      RulesGetViolationsAnswerSchema.parse(antwort); // CR-GC-1255: Antwortvertrag; zurück geht das Original
      return antwort;
    },
  } satisfies MCPTool<typeof RulesGetViolationsInputSchema, RulesGetViolationsAnswer>;
}

// READINESS tool — exposes the family readiness report (marks, findings per stage) (CR-GC-107 / MOD-readiness)
// over the agent surface. se-review / se-status read it instead of the retired
// GET /api/graph/readiness. Delegates to scoreReadiness(harness) → evaluateRules()
// (L2 gate) so the score is driven by contracts V3_RULES (R-/RD-), never foreign BQ-*.
export function bindGraphReadiness(ctx: ToolPort) {
  const { harness, graphVersion, arbeitsmenge } = ctx;

  return {
    name: 'graph_readiness',
    description:
      'Where does the project stand? Coverage and severity from ONE rule run: the marks ' +
      'SRR/PDR/CDR/TRR/Bau, the findings per stage and the steering space. Take it to decide WHAT NEXT, ' +
      'not to diagnose a finding (rules_get_violations). Read `score` with `measured`, the numbers with ' +
      '`skipped` and `importCoverage`. `verlauf: N` adds the last N committed states. ' +
      '`graph_help({token:"graph_readiness"})` explains every block. Read-only.',
    inputSchema: GraphReadinessInputSchema,
    async handler(raw) {
      const input = GraphReadinessInputSchema.parse(raw);
      // EINE Erhebung, zwei Ableitungen (Report mit Marken, skipped) — CR-GC-398.
      const ev = evaluateAll(harness);
      // CR-GC-537: EIN Snapshot für die beiden Projektionen des Steering-Katalogs
      // (stages und steer). Vorher nahm `dimensionReadiness` ihn selbst —
      // ein zweiter Aufruf hier hiesse, denselben vollen Regellauf zweimal zu fahren
      // und beide Blöcke aus verschiedenen Erhebungen zu speisen.
      const snapshot = takeSteeringSnapshot({ graph: harness.getGraph(), policy: harness.getMetricPolicy() });
      const report = readinessOf(ev);
      // Intent-Coverage (CR-GC-295): nur wenn die Config bestätigte Anker trägt;
      // der Loader prüft dabei auch die Zielkonflikt-Paare (Warning, kein Block).
      const anchors = loadTargetProfile(harness.getRepoRoot())?.profile.intentAnchors ?? [];
      const coverage =
        anchors.length > 0
          ? intentCoverage({
              anchors,
              elements: harness.getGraph().nodes.map((n) => ({ id: n.uid, type: n.type, name: n.name, description: n.description })),
            })
          : null;
      /*
       * CR-GC-613 — hier steht der Umfang als AUSWEIS, und die Zahlen bleiben global.
       *
       * Das ist kein halber Schnitt, sondern die Zusage dieses Werkzeugs: Readiness ist eine
       * Aussage ueber das PROJEKT ("wie viele Stellen sind erledigt"). Eine auf die eigenen
       * Schreibzuege geschnittene Compliance-Zahl waere genau das, wovor der CR selbst warnt —
       * ein Gate, das gruen meldet, weil es weniger gesehen hat. `umfang` sagt deshalb, was die
       * Sitzung angefasst hat und wie viele Funde AUSSERHALB davon liegen; geschnitten wird die
       * Verstossliste der beiden Diagnose-Werkzeuge, nie der Score.
       */
      const umfang = schneide({ elemente: report.violations.map((v) => v.elementId ?? null), arbeitsmenge: await arbeitsmenge() }).umfang;
      const shown = input.detail ? report : summarizeReadiness(report);
      const antwort = {
        ...shown,
        umfang,
        // CR-GC-758: aus DENSELBEN Befunden wie die Marken (`report.violations`) — eine Zahl je Stufe im
        // Bericht, dieselbe wie im Viewer und im Schritt (CR-GC-766); der Bericht zaehlt zusaetzlich den
        // Code-Abgleich (RC), den der Schritt je Batch nicht fahren kann.
        stages: countByStage(report.violations).map((s) => ({ name: s.name, findings: s.findings })),
        steer: snapshot.steer,
        graphVersion: graphVersion(),
        intentCoverage: coverage,
        skipped: ev.skipped,
        // CR-GC-489: die REICHWEITE gehoert neben das Urteil. `rules_get_violations({scope:"all"})` fuehrt sie
        // schon als Geschwister von `skipped`; hier fehlte sie — und genau hier liest jemand
        // „wie fertig bin ich?". Ohne sie sieht 0 % Bindung aus wie 0 Verstoesse (gemessen:
        // FUNC-realRef 100/92/81 % in drei Repos, 0 % in moneyflow).
        importCoverage: ev.importCoverage,
        callCoverage: ev.callCoverage,
        modeCoverage: ev.modeCoverage,
        catalogs: ruleCatalogs(harness),
        heldBackTraces: heldBackTraces({ repoRoot: harness.getRepoRoot(), systemId: harness.getScope().systemId, live: harness.getGraph() }),
        ...(input.verlauf
          ? {
              verlauf: verlaufAmRepo(
                VerlaufAmRepoEingabeSchema.parse({
                  repoRoot: harness.getRepoRoot(),
                  storeDir: harness.getStoreDir(),
                  policy: harness.getMetricPolicy(),
                  policySource: harness.getGraphcodeConfig().source,
                  window: input.verlauf,
                }),
              ),
            }
          : {}),
      };
      GraphReadinessAnswerSchema.parse(antwort); // CR-GC-1255: Antwortvertrag; zurück geht das Original
      return antwort;
    },
  } satisfies MCPTool<typeof GraphReadinessInputSchema, GraphReadinessAnswer>;
}

// TEST-DEDUCTION tool — selective test set (CR-GC-134 + CR-GC-204 / FUNC-deduce-tests
// + FUNC-resolve-tests-from-code). Resolves the impacted TEST nodes via the SINGLE
// harness.testImpact() traversal (one getSubgraph primitive, no parallel blast-radius):
// a CODE changeset (MOD/FUNC) is walked DIRECTIONALLY `node →satisfy/allocate→ REQ
// →verify→ TEST`, a REQ changeset degenerates to its verify-dependents. Each impacted
// TEST is resolved via its `testRefs` runnable bindings to concrete files; the emitted
// command runs ONLY those affected test files — never the full suite. TESTs without a
// testRefs (unbound) surface under `unresolved`, never lost.
//
// git-diff → node: the changeSet is graph node uids, not paths. The agent maps a
// changed source file to its node by the repo's MOD/FUNC naming convention
// (`src/codec.ts` → `MOD-codec`, a function → its `FUNC-*`); `graph_elements({search})`
// looks the uid up when the convention is ambiguous. graph_tests stays path-agnostic so
// the same deduction works for any consumer regardless of its file layout.
export function bindGraphTests(ctx: ToolPort) {
  const { harness } = ctx;

  return {
    name: 'graph_tests',
    description:
      'Deduce the minimal selective test set for a change (FUNC-deduce-tests / CR-GC-134 + ' +
      'FUNC-resolve-tests-from-code / CR-GC-204). Maps a changeSet (changed node uids — a CODE ' +
      'node MOD/FUNC or a REQ) → impacted TEST nodes via the SINGLE harness.testImpact() traversal: ' +
      'a code node is walked DIRECTIONALLY `node →satisfy/allocate→ REQ →verify→ TEST` (not plain ' +
      'incoming-impact, which never reaches a code node’s tests), a REQ degenerates to its verify- ' +
      'dependents. Resolves each impacted TEST via its `testRefs` bindings [{file, case?, tool, level?}, …] ' +
      'and emits the minimal `vitest run <only-affected-files>` command + coverage. TESTs without a ' +
      'resolvable testRefs (unbound) or a missing file are reported under `unresolved` (never silently dropped).',
    inputSchema: GraphTestsInputSchema,
    async handler(raw) {
      const input = GraphTestsInputSchema.parse(raw);
      // Directed code→REQ→TEST resolution via the SINGLE getSubgraph primitive
      // (harness.testImpact — one traversal path, no second blast-radius).
      const directed = await harness.testImpact({ changeSet: input.changeSet, depth: input.depth });
      const impacted = new Map<string, GraphNode>();
      for (const node of directed.nodes) impacted.set(node.uid, node);

      const impactedTests = [...impacted.values()].filter((n) => n.type === 'TEST');

      const tests: Array<{ id: string; name: string; testRefs: TestRef[] }> = [];
      const unresolved: Array<{ id: string; name: string; reason: string }> = [];
      const files = new Set<string>();
      const manuell: Array<{ id: string; name: string; file: string }> = [];

      for (const node of impactedTests) {
        // CR-SM-360: der Familienleser unterscheidet „fehlt" von „kaputt" — beides ist hier ein
        // eigener, benannter Grund, kein stilles Weglassen.
        const read = readTestRefs(node.attributes);
        if (read.state === 'absent') {
          unresolved.push({ id: node.uid, name: node.name, reason: 'no testRefs attribute' });
          continue;
        }
        if (read.state === 'invalid') {
          unresolved.push({ id: node.uid, name: node.name, reason: `invalid testRefs: ${read.error}` });
          continue;
        }
        // CR-GC-338: ALLE Dateien der Abnahme in den selektiven Lauf — genau dafuer ist
        // 1:n da (CR-SM-231). Nur die erste zu nehmen liesse den Visual-Lauf ungelaufen.
        const fehlend: string[] = [];
        for (const ref of read.value) {
          // CR-GC-964: eine Testbeschreibung von Hand ist kein Testcode — nie in den Befehl.
          if (ref.tool === manuellWerkzeug()) manuell.push({ id: node.uid, name: node.name, file: ref.file });
          // CR-GC-1190: vitest laesst eine fehlende Datei still weg — der Lauf waere gruen, weil er
          // weniger gesehen hat. Die Spur nennt sie selbst und nimmt sie nicht in den Befehl.
          else if (!existsSync(join(harness.getRepoRoot(), ref.file))) fehlend.push(ref.file);
          else files.add(ref.file);
        }
        // Ein TEST, dessen Dateien alle fehlen, ist nicht aufgeloest und zaehlt nicht unter `tests`.
        if (fehlend.length < read.value.length) tests.push({ id: node.uid, name: node.name, testRefs: read.value });
        if (fehlend.length > 0) {
          unresolved.push({ id: node.uid, name: node.name, reason: `bound testRefs file missing: ${fehlend.join(', ')}` });
        }
      }

      // Minimal selective run: ONLY the affected test files, sorted+deduped.
      const fileList = [...files].sort();
      const command = fileList.length > 0 ? `vitest run ${fileList.join(' ')}` : 'vitest run --passWithNoTests';

      // FLOW-test-selection: die Werkzeugantwort passiert ihren Vertrag am
      // Werkzeugrand (SCHEMA-test-selection). Der Konsument ist ein Agent, der auf
      // `command` blind ein Testkommando faehrt — eine formfremde Antwort muss hier
      // scheitern, nicht dort.
      return TestSelectionSchema.parse({
        command,
        tests,
        coverage: {
          changeSet: input.changeSet,
          impactedNodes: impacted.size,
          impactedTests: impactedTests.length,
          resolved: tests.length,
          files: fileList,
        },
        unresolved,
        manuell,
      });
    },
  } satisfies MCPTool<typeof GraphTestsInputSchema, TestSelection>;
}
