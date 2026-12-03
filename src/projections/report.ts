/**
 * tools/report.ts — read-only REPORTING tools (MOD-mcp-tools, CR-GC-256).
 *
 * The derived views on the governed graph: rules (rules_evaluate /
 * rules_get_violations), audit (audit_trail / audit_stats),
 * readiness (graph_readiness), selective tests (graph_tests) and the authoring /
 * help surface (graph_help / graph_authoring_guide). All read-only — every number
 * here is derived from `harness.evaluateRules()` or the audit log, never stored.
 *
 * Size guard (CR-GC-256 §6): with nine tools this is the group that will hit the
 * 500-line limit first — the next reporting tool splits it, it does not grow.
 *
 * @author andreas@siglochconsulting
 */

import { gedaempft, hinweisAus, type UmbauHinweis } from '../loop/umbau-ausloeser.js';
import { z } from 'zod/v4';
import type { GraphNode } from '@sigloch/graph-api-core';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import {
  readTestRefs,
  type TestRef,
  TRACE_PATTERNS,
  ALL_RULE_DEFS,
  type RuleStage,
  type ImportCoverage,
  type CallCoverage,
  type SteerSpaceType,
} from '@sigloch/contracts/se';
import { takeSteeringSnapshot, steerSpaceOf, type SteeringSnapshot } from '../kernel/measure/steering-snapshot.js';
import { summarizeReadiness, type ReadinessReport } from '../kernel/measure/readiness.js';
import {
  evaluateAll,
  readinessOf,
  ruleCatalogs,
  stripViolationContext,
  type Finding,
  type RuleCatalogs,
} from '../kernel/evaluation.js';
import { countByStage, groupViolations, type ViolationGroup } from '@sigloch/graphcode-client';
import { abgenommenIn } from '../kernel/measure/focus-set.js';
import { toOntologyGraph } from '../kernel/conformance.js';
import { loadTargetProfile, intentCoverage, type AnchorCoverage } from '../loop/target-profile.js';
import { stufenRang } from '../loop/generate-step-core.js';
import { helpEntry, GraphHelpAnswerSchema, type HelpEntry } from './help.js';
import { attributesFor, formatEExampleFor, type AttributeHint } from './authoring-example.js';
import { MANUELL, TestSelectionSchema, type TestSelection } from '../kernel/measure/test-selection.js';
import type { MCPTool, MCPToolRegistry, ToolPort } from '../kernel/tool-contract.js';
import { heldBackTraces, type RejectedTrace } from '../kernel/harness-import.js';
import { schneide, type Umfang } from '../kernel/measure/working-set.js';
import { verlaufAmRepo, VerlaufAmRepoEingabeSchema } from './verlauf-repo.js';
import type { Verlauf } from './verlauf.js';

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
 * Schreibzug), dann nach Stufe — frueheste zuerst, derselbe Rang wie beim Schritt (`stufenRang`) —,
 * in einer Stufe die haeufigste Regel (die Ordnung, in der `groupViolations` liefert; der Sort ist
 * stabil). `se:close-violations` arbeitet die Liste so ab, wie sie kommt; die Reihenfolge stand dort
 * als Prosa und wich damit vom Katalog ab, sobald eine Regel die Stufe wechselte.
 */
function inArbeitsreihenfolge(groups: ViolationGroup[], acceptedByRule: ReadonlyMap<string, number>): ViolationGroupWithStage[] {
  return groups
    .map((g): ViolationGroupWithStage => {
      const stage = STAGE_OF.get(g.ruleId);
      const acceptedCount = acceptedByRule.get(g.ruleId);
      return { ...g, ...(stage === undefined ? {} : { stage }), ...(acceptedCount ? { acceptedCount } : {}) };
    })
    .sort((a, b) => (SCHWERE[a.severity] ?? 3) - (SCHWERE[b.severity] ?? 3) || stufenRang(a.ruleId) - stufenRang(b.ruleId));
}

export const RulesEvaluateInputSchema = z.object({ detail: detailField });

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

/**
 * CR-GC-847: `token` ist Pflicht. Die Betriebsart ohne token rechnete eine volle Erhebung und
 * doppelte `rules_get_violations` — mit anderem Umfang und anderem Wortlaut. Der Fehler nennt
 * das Werkzeug, das die Frage nach dem naechsten Schritt beantwortet.
 */
export const GRAPH_HELP_TOKEN_REQUIRED =
  'graph_help needs a `token` — it explains one rule, mark, panel, artifact, metric, tool or vocabulary ' +
  'token. For what to do next, take rules_get_violations({detail:"grouped"}).';

export const GraphHelpInputSchema = z.object({
  token: z
    .string({ error: GRAPH_HELP_TOKEN_REQUIRED })
    .describe(
      'The token to explain: a ruleId (R-04), mark (CDR), panel id (recommendations), ' +
        'artifact id (fmea), metric (coherence), tool (graph_mutate), element type (REQ) or trace type (satisfy).',
    ),
});

/** Authoring-guide input (CR-GC-231) — which ElementType to surface legal edges for. */
export const GraphAuthoringGuideInputSchema = z.object({
  type: z.string().describe('The ElementType to author (e.g. UC, REQ, FUNC, TEST, MOD, ACTOR).'),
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

export function bindReportTools(ctx: ToolPort) {
  const { harness, graphVersion, arbeitsmenge } = ctx;

  /**
   * Projektion der EINEN Ergebnisliste — nie eine zweite Erhebung (CR-GC-398).
   * `grouped` (CR-GC-411) delegiert an die SSOT-Aggregation aus
   * @sigloch/graphcode-client, dieselbe, die das gve-Dashboard rendert — kein
   * zweiter Gruppierungspfad in der Familie. Dazu je Gruppe die Stufe, in Arbeitsreihenfolge (CR-GC-750).
   */
  const project = (findings: MarkedFinding[], detail: Detail): MarkedFinding[] | ViolationGroupWithStage[] => {
    if (detail === 'full') return findings;
    if (detail === 'grouped') {
      const acceptedByRule = new Map<string, number>();
      for (const f of findings) if (f.accepted) acceptedByRule.set(f.ruleId, (acceptedByRule.get(f.ruleId) ?? 0) + 1);
      return inArbeitsreihenfolge(groupViolations(findings), acceptedByRule);
    }
    return stripViolationContext(findings).map((f, i) => (findings[i]!.accepted ? { ...f, accepted: true as const } : f));
  };

  /**
   * CR-GC-1053: abgenommene Befunde markieren und getrennt zaehlen — dieselbe Bedingung wie die
   * Fokusmenge (`abgenommenIn`). `open + accepted` ist die Zahl der gelieferten Befunde.
   */
  const trenne = (findings: Finding[]): { marked: MarkedFinding[]; open: number; accepted: number } => {
    const abgenommen = abgenommenIn(toOntologyGraph(harness.getGraph()));
    const marked = findings.map((f): MarkedFinding => (abgenommen(f.ruleId, f.elementId ?? '') ? { ...f, accepted: true } : f));
    const accepted = marked.filter((f) => f.accepted).length;
    return { marked, open: marked.length - accepted, accepted };
  };

  const rules_evaluate: MCPTool<
    typeof RulesEvaluateInputSchema,
    {
      violations: MarkedFinding[] | ViolationGroupWithStage[];
      /** CR-GC-1053: Befunde ohne Abnahme / mit Abnahme; Summe = Zahl aller Befunde. */
      open: number;
      accepted: number;
      skipped: string[];
      notInGate: string[];
      importCoverage: ImportCoverage | null;
      callCoverage: CallCoverage | null;
    }
  > = {
    name: 'rules_evaluate',
    description:
      'The whole rule picture in three non-overlapping layers: what FIRED, what was NOT evaluated ' +
      '(`skipped`), and what the gate catalog does not carry at all (`notInGate`). Take it when you ' +
      'want to know what the judgement could and could not see; take rules_get_violations when you want ' +
      'the work list. Reading the result without `skipped` treats a partial figure as a complete one. ' +
      '`graph_help({token:"rules_evaluate"})` explains the layers. Read-only.',
    inputSchema: RulesEvaluateInputSchema,
    async handler(raw) {
      const input = RulesEvaluateInputSchema.parse(raw);
      const ev = evaluateAll(harness);
      const t = trenne(ev.findings);
      return {
        violations: project(t.marked, input.detail),
        open: t.open,
        accepted: t.accepted,
        skipped: ev.skipped,
        notInGate: ev.notInGate,
        importCoverage: ev.importCoverage,
        callCoverage: ev.callCoverage,
      };
    },
  };

  const rules_get_violations: MCPTool<
    typeof RulesGetViolationsInputSchema,
    {
      violations: MarkedFinding[] | ViolationGroupWithStage[];
      total: number;
      /** CR-GC-1053: von den gelieferten Befunden ohne / mit Abnahme; Summe = `total`. */
      open: number;
      accepted: number;
      skipped: string[];
      notInGate: string[];
      umfang: Umfang;
      /** CR-GC-1060: nur bei `scope: "all"`, dieselben Felder wie `rules_evaluate`. */
      importCoverage?: ImportCoverage | null;
      callCoverage?: CallCoverage | null;
      /** CR-GC-934: ein Befund einer Regel mit Zug ist offen — weiter mit graph_suggest; null sonst. */
      umbau: UmbauHinweis | null;
    }
  > = {
    name: 'rules_get_violations',
    description:
      'The work list: what is broken, each finding with its `fixHint` and candidate targets. Take it ' +
      'to REPAIR; rules_evaluate shows what was not evaluated. `scope` session ' +
      '(default): uids this session WROTE, `umfang` counts the rest; all: whole model. ' +
      '`total` counts only the evaluated rules, so read it with `skipped`.',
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
      const { genommen, umfang } = schneide(matched, menge, (v) => v.elementId);
      // `total` ist die Zahl der VERSTÖSSE, nie der Gruppen — auch bei
      // detail:'grouped' (CR-GC-411): die gefilterte Grundgesamtheit ist die
      // Aussage, die Projektion ändert nur ihre Darstellung. Seit CR-GC-613 zaehlt sie die
      // GELIEFERTEN — was ausserhalb liegt, steht in `umfang.ausserhalb`, nie doppelt.
      const t = trenne(genommen);
      return {
        violations: project(t.marked, input.detail),
        total: genommen.length,
        open: t.open,
        accepted: t.accepted,
        umfang,
        skipped: ev.skipped,
        notInGate: ev.notInGate,
        ...(input.scope === 'all' ? { importCoverage: ev.importCoverage, callCoverage: ev.callCoverage } : {}),
        // CR-GC-934: ueber das ganze Modell, nicht die Arbeitsmenge — ein Umbau-Zug ist nie lokal.
        umbau: gedaempft(harness, graphVersion(), hinweisAus(ev.findings)),
      };
    },
  };

  // READINESS tool — exposes the family readiness report (marks, findings per stage) (CR-GC-107 / MOD-readiness)
  // over the agent surface. se-review / se-status read it instead of the retired
  // GET /api/graph/readiness. Delegates to scoreReadiness(harness) → evaluateRules()
  // (L2 gate) so the score is driven by contracts V3_RULES (R-/RD-), never foreign BQ-*.

  const graph_readiness: MCPTool<
    typeof GraphReadinessInputSchema,
    // CR-GC-748: `marks` (SRR/PDR/CDR/TRR/Bau, je `reached` und `holding`) reist im Bericht des
    // Clients mit — durchgereicht, hier weder gerechnet noch angereichert.
    ReadinessReport & {
      /** CR-GC-757: Befunde je Stufe (1–12, dann `immer`) — aus DEMSELBEN Snapshot wie graph_generate.
       * Keine Prozentzahl, kein Nenner: gezaehlt wird, was meldet. */
      stages: SteeringSnapshot['stages'];
      /** CR-GC-537: der STEUERUNGSRAUM — `worst`/`worstAt`/`mean`/`score`/`measured` plus
       * einen Term je gemessener Blackbox (`value`, `threshold`, normierter `overshoot`).
       * Die DRITTE Projektion desselben Regelstroms: readiness misst Abdeckung, dieser
       * Block Ausprägung. Aus se-engines `steerTerms`/`steerScore`, nie hier gerechnet. */
      steer: SteerSpaceType;
      /** CR-GC-613: was die Sitzung angefasst hat und wie viele Funde ausserhalb liegen. Die
       * SCORES bleiben global — eine geschnittene Compliance-Zahl waere ein falsches Gruen. */
      umfang: Umfang;
      graphVersion: number;
      /** Intent-Coverage-Read-out (CR-GC-295): je bestätigtem Anker, ob/wo er in
       * UC/REQ/FUNC adressiert ist. KPI, NIE ein Gate-Blocker — Abdeckung sagt
       * "adressiert", nicht "gut gelöst". null ohne Config/intentAnchors. */
      intentCoverage: AnchorCoverage[] | null;
      /** CR-GC-489: die Reichweite neben dem Urteil — wie viel des Import-Graphen die
       * RC-Auflösung überhaupt ansehen konnte. `null`, wenn die Konformanz gar nicht lief
       * (dann nennt `skipped` die RC-Regeln). Ohne sie sieht 0 % Bindung aus wie 0 Verstöße. */
      importCoverage: ImportCoverage | null;
      /** CR-GC-846: die Reichweite von RC-12 — die Fluss-Paare je Grund, neben `importCoverage`. */
      callCoverage: CallCoverage | null;
      /** CR-GC-398/428: was NICHT ausgewertet wurde — jede nicht ausgewertete Regel als
       * `rule:<id>`, seit CR-GC-489 einschließlich der RC-Regeln beim Namen statt hinter
       * einem Quellen-Token. Leer = vollständig. Ohne dieses Feld ist
       * violationsByRule nicht interpretierbar. */
      skipped: string[];
      /** CR-GC-428: aus welchem Regelkatalog welcher Zahlenblock stammt. Die
       * Verstoßzahlen kommen aus dem geladenen Gate-Katalog, stages
       * aus dem vollen contracts-Katalog — bisher stand das nur im Beschreibungs-
       * text, nie am Ergebnis. */
      catalogs: RuleCatalogs;
      /** CR-GC-532: committed traces no pattern admits, held back from the store (CR-GC-530).
       * R-18 cannot report them — they are not in the graph. Derived, so it survives a restart;
       * empties with the export that finishes the repair (delete-edge, then graph_export). */
      heldBackTraces: RejectedTrace[];
      /** CR-GC-946: nur mit Eingabe `verlauf` — dieselben Zahlen je committetem Stand, ohne Code-Abgleich (`skippedRules`). */
      verlauf?: Verlauf;
    }
  > = {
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
      const snapshot = takeSteeringSnapshot(harness.getGraph(), harness.getMetricPolicy());
      const report = readinessOf(ev);
      // Intent-Coverage (CR-GC-295): nur wenn die Config bestätigte Anker trägt;
      // der Loader prüft dabei auch die Zielkonflikt-Paare (Warning, kein Block).
      const anchors = loadTargetProfile(harness.getRepoRoot())?.profile.intentAnchors ?? [];
      const coverage =
        anchors.length > 0
          ? intentCoverage(
              anchors,
              harness.getGraph().nodes.map((n) => ({ id: n.uid, type: n.type, name: n.name, description: n.description })),
            )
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
      const umfang = schneide(report.violations, await arbeitsmenge(), (v) => v.elementId).umfang;
      const shown = input.detail ? report : summarizeReadiness(report);
      return {
        ...shown,
        umfang,
        // CR-GC-758: aus DENSELBEN Befunden wie die Marken (`report.violations`) — eine Zahl je Stufe im
        // Bericht, dieselbe wie im Viewer und im Schritt (CR-GC-766); der Bericht zaehlt zusaetzlich den
        // Code-Abgleich (RC), den der Schritt je Batch nicht fahren kann.
        stages: countByStage(report.violations).map((s) => ({ name: s.name, findings: s.findings })),
        steer: steerSpaceOf(snapshot),
        graphVersion: graphVersion(),
        intentCoverage: coverage,
        skipped: ev.skipped,
        // CR-GC-489: die REICHWEITE gehoert neben das Urteil. `rules_evaluate` fuehrte sie
        // schon als Geschwister von `skipped`; hier fehlte sie — und genau hier liest jemand
        // „wie fertig bin ich?". Ohne sie sieht 0 % Bindung aus wie 0 Verstoesse (gemessen:
        // FUNC-realRef 100/92/81 % in drei Repos, 0 % in moneyflow).
        importCoverage: ev.importCoverage,
        callCoverage: ev.callCoverage,
        catalogs: ruleCatalogs(harness),
        heldBackTraces: heldBackTraces(harness.getRepoRoot(), harness.getScope().systemId, harness.getGraph()),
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
    },
  };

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

  const graph_tests: MCPTool<typeof GraphTestsInputSchema, TestSelection> = {
    name: 'graph_tests',
    description:
      'Deduce the minimal selective test set for a change (FUNC-deduce-tests / CR-GC-134 + ' +
      'FUNC-resolve-tests-from-code / CR-GC-204). Maps a changeSet (changed node uids — a CODE ' +
      'node MOD/FUNC or a REQ) → impacted TEST nodes via the SINGLE harness.testImpact() traversal: ' +
      'a code node is walked DIRECTIONALLY `node →satisfy/allocate→ REQ →verify→ TEST` (not plain ' +
      'incoming-impact, which never reaches a code node’s tests), a REQ degenerates to its verify- ' +
      'dependents. Resolves each impacted TEST via its `testRefs` bindings [{file, case?, tool, level?}, …] ' +
      'and emits the minimal `vitest run <only-affected-files>` command + coverage. TESTs without a ' +
      'resolvable testRefs (unbound) are reported under `unresolved` (never silently dropped).',
    inputSchema: GraphTestsInputSchema,
    async handler(raw) {
      const input = GraphTestsInputSchema.parse(raw);
      // Directed code→REQ→TEST resolution via the SINGLE getSubgraph primitive
      // (harness.testImpact — one traversal path, no second blast-radius).
      const directed = await harness.testImpact(input.changeSet, input.depth);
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
        tests.push({ id: node.uid, name: node.name, testRefs: read.value });
        for (const ref of read.value) {
          // CR-GC-964: eine Testbeschreibung von Hand ist kein Testcode — nie in den Befehl.
          if (ref.tool === MANUELL) manuell.push({ id: node.uid, name: node.name, file: ref.file });
          else files.add(ref.file);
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
  };

  const graph_help: MCPTool<typeof GraphHelpInputSchema, HelpEntry> = {
    name: 'graph_help',
    description:
      'What does this rule / gate / panel / metric / tool mean, and what do I do about it? Plain ' +
      'language and the SE term for any on-screen token, plus the exact fix where one applies. Take it ' +
      'instead of guessing from a rule id — and instead of asking a tool description to carry the ' +
      'semantics. `token` is required; what to do next is rules_get_violations({detail:"grouped"}) (CR-GC-847).',
    inputSchema: GraphHelpInputSchema,
    async handler(raw) {
      const input = GraphHelpInputSchema.parse(raw);
      const entry = helpEntry(input.token);
      if (!entry) {
        throw new Error(
          `graph_help: unknown token '${input.token}'. Try a ruleId (e.g. R-04), a mark (SRR/PDR/CDR/TRR/Bau), ` +
            `a panel (readiness/recommendations/artifacts/impact/health), an artifact ` +
            `(e.g. fmea), a metric dimension (coherence/modifiability/faultTolerance/flowEfficiency/` +
            `viability/scalability), an element type (e.g. REQ) or a trace type (e.g. satisfy).`,
        );
      }
      return GraphHelpAnswerSchema.parse(entry);
    },
  };

  /**
   * CR-GC-622 — die Sitzung merkt sich, welcher Typ schon einen vollen Leitfaden bekommen hat.
   *
   * Der Satz "take it ONCE" stand seit CR-GC-612 in der Beschreibung; im Spezifikationslauf
   * `opus5-0` (2026-09-22) fielen trotzdem 10 Aufrufe / 22.769 Zeichen an. Ein Satz in der
   * Beschreibung ersetzt keine Idempotenz im Werkzeug — die Antwort haengt an `SE_DESCRIPTOR` und
   * `TRACE_PATTERNS`, nicht am Graphen, sie ist je Typ konstant.
   *
   * Die Closure IST die Sitzung: `bindReportTools` wird einmal je Host gebunden (derselbe
   * Lebensdauer-Grund, aus dem `tool-context.ts` seinen Zustand hinter eine Fabrik legt).
   */
  const leitfadenAufruf = new Map<string, number>();
  let leitfadenZaehler = 0;

  const graph_authoring_guide: MCPTool<
    typeof GraphAuthoringGuideInputSchema,
    {
      type: string;
      outgoing: Array<{ edgeType: string; targetType: string; cardinality?: string; description?: string }>;
      incoming: Array<{ edgeType: string; sourceType: string; cardinality?: string; description?: string }>;
      requiredAttrs: string[];
      attributes?: AttributeHint[];
      formatEExample?: string;
      wiederholt?: string;
    }
  > = {
    name: 'graph_authoring_guide',
    description:
      'How do I write THIS element type through the gate: the legal trace patterns, the attributes it ' +
      'carries, and one Format-E example. Take it ONCE per type — a repeat call in the same session ' +
      'returns the edge grammar only and says which call carried the rest (CR-GC-622).',
    inputSchema: GraphAuthoringGuideInputSchema,
    async handler(raw) {
      const input = GraphAuthoringGuideInputSchema.parse(raw);
      const descriptor = SE_DESCRIPTOR.nodeTypes[input.type as keyof typeof SE_DESCRIPTOR.nodeTypes];
      if (!descriptor) {
        throw new Error(
          `graph_authoring_guide: unknown element type '${input.type}'. Valid types: ` +
            `${Object.keys(SE_DESCRIPTOR.nodeTypes).join(', ')}.`,
        );
      }
      const patterns = TRACE_PATTERNS as ReadonlyArray<{
        source: string;
        target: string;
        type: string;
        cardinality?: string;
        description?: string;
      }>;
      const outgoing = patterns
        .filter((p) => p.source === input.type)
        .map((p) => ({ edgeType: p.type, targetType: p.target, cardinality: p.cardinality, description: p.description }));
      const incoming = patterns
        .filter((p) => p.target === input.type)
        .map((p) => ({ edgeType: p.type, sourceType: p.source, cardinality: p.cardinality, description: p.description }));
      const requiredAttrs = [...(descriptor.requiredAttrs ?? [])];
      const ersterAufruf = leitfadenAufruf.get(input.type);
      leitfadenZaehler += 1;
      if (ersterAufruf !== undefined) {
        // GEKUERZT, nicht leer: die Kanten-Grammatik bleibt vollstaendig. Der Executor bettet sie
        // JEDE Runde neu in den Rundenprompt ein (`buildRoundChannels`) und liest dafuer genau
        // `outgoing`/`incoming`/`requiredAttrs` — ein Stub haette ab Runde 2 den Block geleert,
        // dessen Vorhandensein derselbe Prompt zusichert. Weg fallen die Attribut-Hinweise, das
        // Format-E-Beispiel und die Kanten-Beschreibungen: 1.823 → 402 Zeichen im Mittel ueber
        // alle 12 Elementtypen.
        const ohneText = <T extends { description?: string }>(e: T): Omit<T, 'description'> => {
          const { description: _weg, ...rest } = e;
          return rest;
        };
        return {
          type: input.type,
          outgoing: outgoing.map(ohneText),
          incoming: incoming.map(ohneText),
          requiredAttrs,
          wiederholt:
            `Attribut-Hinweise und Format-E-Beispiel fuer ${input.type} standen in Aufruf ` +
            `${ersterAufruf} dieser Sitzung; die Kanten-Grammatik steht hier vollstaendig.`,
        };
      }
      leitfadenAufruf.set(input.type, leitfadenZaehler);
      return {
        type: input.type,
        outgoing,
        incoming,
        requiredAttrs,
        attributes: attributesFor(input.type),
        // CR-GC-625: das Beispiel zeigt den Kanten-Fan-out an einem ECHTEN Muster dieses Typs —
        // `outgoing` liegt hier schon, es wird gereicht statt neu abgeleitet.
        formatEExample: formatEExampleFor(input.type, outgoing),
      };
    },
  };

  return {
    rules_evaluate,
    rules_get_violations,
    graph_readiness,
    graph_tests,
    graph_help,
    graph_authoring_guide,
  } satisfies MCPToolRegistry;
}
