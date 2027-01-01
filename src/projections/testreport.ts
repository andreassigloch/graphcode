/**
 * tools/testreport.ts — der Rückweg vom Testlauf in den Graphen (CR-GC-327).
 *
 * Zwei Tools, eine Sache: `graph_test_ingest` nimmt ein Runner-Ergebnis entgegen und
 * schreibt es über DAS Gate an die TEST-Knoten; `graph_test_report` gibt je REQ heraus,
 * welcher TEST mit welchem Ergebnis dahintersteht — inklusive des expliziten Zustands
 * „nicht gelaufen".
 *
 * Eigene Gruppe, nicht in `tools/report.ts`: dessen Größen-Guard (CR-GC-256 §6) sagt,
 * der nächste Reporting-Tool splittet die Datei.
 *
 * KEIN Testrunner: graphcode führt nichts aus. Wer den Lauf startet, bleibt Sache des
 * Aufrufers — hier kommt nur sein Ergebnis an. Und KEIN Seitenkanal: der Ingest baut
 * `update-node`-Kommandos und schickt sie durch `harness.mutate()` wie jeder andere
 * Write (Gate, Audit, Provenienz).
 *
 * @author andreas@siglochconsulting
 */

import { existsSync, readFileSync } from 'node:fs';
import { isAbsolute, join, relative } from 'node:path';
import { z } from 'zod/v4';
import { TestResult } from '@sigloch/contracts/se';
import { MutateTier, RuleViolationSchema, type MutateCommand } from '@sigloch/contracts/harness';
import { readTestRefs } from '@sigloch/contracts/se';
import { liveTestCases } from '../kernel/conformance.js';
import {
  planIngest,
  planWithdrawal,
  parseVitestJson,
  samePath,
  verificationReport,
  TestRefBindingSchema,
  TestResultAssignmentSchema,
  TestResultWithdrawalSchema,
  type RunnerFileResult,
  type KopfZugang,
  type TestResultWithdrawal,
  fasseZusammen,
  VerificationReportSchema,
} from './verification-report.js';
import { mitGetragenenReq, schneide, UmfangSchema } from '../kernel/measure/working-set.js';
import type { MCPTool, ToolPort } from '../kernel/tool-contract.js';

/** Geänderte Knoten, wie bei graph_tests. */
const GeaenderteKnoten = z.array(z.string().min(1)).min(1);

/**
 * Die Eingabe von graph_test_ingest (SCHEMA-test-ingest-input, CR-GC-992): ein Objekt mit
 * `consumerId`, `dryRun` und dem Pflichtfeld `ingest`. Das Feld trägt genau eine von drei Varianten,
 * gewählt über `art`: ein roher Bericht, eine Liste von Ergebnissen, oder nur die Rücknahme. Die Fälle
 * „beides zugleich“ und „nichts“ sind damit nicht ausdrückbar; früher prüften sie zwei `.refine`.
 */
export const GraphTestIngestInputSchema = z.strictObject({
  ingest: z
    .discriminatedUnion('art', [
      z.strictObject({
        art: z.literal('report'),
        report: z.string().describe('Raw vitest `--reporter=json` output.'),
        changeSet: GeaenderteKnoten.optional(),
      }),
      z.strictObject({
        art: z.literal('results'),
        results: z
          .array(z.strictObject({ file: z.string().min(1), result: TestResult, tool: z.string().min(1).optional(), evidence: z.string().min(1).optional() }))
          ,
        changeSet: GeaenderteKnoten.optional(),
      }),
      z.strictObject({
        art: z.literal('withdraw'),
        changeSet: GeaenderteKnoten.describe('Changed node uids, as for graph_tests.'),
      }),
    ])
    .describe('One of: art `report` (a vitest run), `results` (parsed results), `withdraw` (a change, no run).'),
  consumerId: z.string().default('test-ingest'),
  dryRun: z.boolean().default(false).describe('true = the plan only, nothing written.'),
});

/**
 * Die Antwort von graph_test_ingest (SCHEMA-test-ingest-answer). Der Handler parst sie beim
 * Erzeugen (RC-04); `tier` und `violations` sind die Felder des Gate-Urteils (contracts).
 */
export const GraphTestIngestAnswerSchema = z.object({
  applied: z.number().int().nonnegative(),
  assignments: z.array(TestResultAssignmentSchema),
  /** Ungebundene Dateien, deren Kopf eine TEST-uid nennt — der Ingest hat sie gebunden. */
  bindings: z.array(TestRefBindingSchema),
  unresolved: z.array(z.object({ file: z.string(), reason: z.string().min(1) })),
  withdrawn: z.array(TestResultWithdrawalSchema),
  success: z.boolean(),
  tier: MutateTier.optional(),
  violations: z.array(RuleViolationSchema),
  graphVersion: z.number().int().nonnegative(),
});
export type GraphTestIngestAnswer = z.infer<typeof GraphTestIngestAnswerSchema>;

export const GraphTestReportInputSchema = z.looseObject({});

/** Die Antwort von graph_test_report (CR-GC-1134): der Prüfbericht über die gelieferten Zeilen, die Modellversion, der Umfang. */
export const GraphTestReportAnswerSchema = z.object({
  ...VerificationReportSchema.shape,
  graphVersion: z.number().int().nonnegative(),
  umfang: UmfangSchema,
});
export type GraphTestReportAnswer = z.infer<typeof GraphTestReportAnswerSchema>;

/**
 * CR-GC-799: die von einer Aenderung betroffenen Tests kommen aus `harness.testImpact` —
 * derselben Auswahl wie `graph_tests` und `verify:code`, keine zweite. Ein TEST im changeSet
 * ist selbst betroffen. Eine unbekannte uid wird abgewiesen: sie naehme still nichts zurueck.
 */
async function planeRuecknahme(harness: ToolPort['harness'], changeSet: string[] | undefined, frisch: RunnerFileResult[]): Promise<TestResultWithdrawal[]> {
  if (!changeSet) return [];
  const graph = harness.getGraph();
  const bekannt = new Map(graph.nodes.map((n) => [n.uid, n.type]));
  const fremd = changeSet.filter((id) => !bekannt.has(id));
  if (fremd.length > 0) {
    throw new Error(`graph_test_ingest: changeSet takes uids of this model; unknown: ${fremd.join(', ')}.`);
  }
  const impacted = await harness.testImpact({ changeSet, depth: 4 });
  const testUids = [
    ...impacted.nodes.filter((n) => n.type === 'TEST').map((n) => n.uid),
    ...changeSet.filter((id) => bekannt.get(id) === 'TEST'),
  ];
  return planWithdrawal(graph, testUids, frisch);
}

/**
 * CR-GC-901: der Zugang zur Testdatei selbst — Pfad relativ zum Repo, Inhalt, Werkzeug. Der
 * vitest-Report nennt kein Werkzeug, weil er selbst vitest ist; `results` muss es mitgeben.
 */
function kopfZugang(root: string, ausVitestReport: boolean): KopfZugang {
  const lies = (relFile: string): string | undefined => {
    const abs = join(root, relFile);
    return existsSync(abs) ? readFileSync(abs, 'utf8') : undefined;
  };
  return {
    relativ(file) {
      if (!isAbsolute(file)) return file.replace(/\\/g, '/').replace(/^\.\//, '');
      const rel = relative(root, file);
      return rel.startsWith('..') || isAbsolute(rel) ? undefined : rel.replace(/\\/g, '/');
    },
    lies,
    tool: (entry) => entry.tool ?? (ausVitestReport ? 'vitest' : undefined),
    lebendeFaelle(relFile) {
      const quelle = lies(relFile);
      return quelle === undefined ? undefined : liveTestCases({ source: quelle, fileName: relFile }).length;
    },
  };
}

export function bindGraphTestIngest(ctx: ToolPort) {
  const { harness, graphVersion, recordAudit, serializeToolWrite } = ctx;

  return {
    name: 'graph_test_ingest',
    description:
      'Feed a test run into the model: each file is ' +
      'matched to TEST nodes via testRef.file and written through the gate. An unbound file whose head ' +
      'names one TEST uid is bound (`bindings`), else `unresolved` with the reason. `changeSet` withdraws ' +
      'the result of every TEST the change impacts (`withdrawn`), unless this call brings a fresh one. `tool` and `evidence` of a result mark a manual run. A `passed` without a live test case is `unresolved`.',
    inputSchema: GraphTestIngestInputSchema,
    async handler(raw) {
      const input = GraphTestIngestInputSchema.parse(raw);
      const { ingest } = input;
      const files: RunnerFileResult[] = ingest.art === 'report' ? parseVitestJson(ingest.report) : ingest.art === 'results' ? ingest.results : [];
      const plan = planIngest(harness.getGraph(), files, kopfZugang(harness.getRepoRoot(), ingest.art === 'report'));
      // CR-GC-1194: `frisch` sind nur die angenommenen Dateien — eine abgelehnte nimmt ein altes passed nicht von der Ruecknahme aus.
      const angenommen = files.filter((f) => [...plan.assignments, ...plan.bindings].some((a) => samePath(a.file, f.file)));
      const withdrawn = await planeRuecknahme(harness, ingest.changeSet, angenommen);

      if (input.dryRun || (plan.assignments.length === 0 && plan.bindings.length === 0 && withdrawn.length === 0)) {
        return GraphTestIngestAnswerSchema.parse({
          applied: 0,
          assignments: plan.assignments,
          bindings: plan.bindings,
          unresolved: plan.unresolved,
          withdrawn,
          success: true,
          tier: 'auto-apply',
          violations: [],
          graphVersion: graphVersion(),
        });
      }

      return serializeToolWrite({ body: async () => {
        const nodes = harness.getGraph().nodes;
        // CR-SM-231b / CR-GC-338: das Ergebnis haengt PRO EINTRAG, nicht am Knoten. Ein Lauf,
        // der EINE von zwei Dateien betrifft, faerbt nur diese — „einer rot, einer gruen" ist
        // damit ueberhaupt erst darstellbar. Ein Knoten-Attribut konnte das nie.
        // EIN Kommando je Knoten, nicht je Zuordnung (CR-GC-386): die Kommandos werden aus
        // dem Zustand VOR dem Batch gebaut, und `testRefs` ist ein Array-Attribut, das als
        // Ganzes ersetzt wird. Bei einer Abnahme aus zwei Dateien überschrieb das zweite
        // Kommando den Stempel des ersten — der Lauf war grün, die Evidenz für eine der
        // beiden Dateien blieb verschwunden und VR-01 meldete sie dauerhaft als pending.
        // CR-GC-799: Zuordnung und Ruecknahme desselben Knotens gehen aus demselben Grund in EIN
        // Kommando — das zweite ueberschriebe sonst das Array des ersten.
        const byNode = new Map<string, typeof plan.assignments>();
        for (const a of plan.assignments) {
          const bucket = byNode.get(a.testUid);
          if (bucket) bucket.push(a);
          else byNode.set(a.testUid, [a]);
        }
        for (const w of withdrawn) if (!byNode.has(w.testUid)) byNode.set(w.testUid, []);
        // CR-GC-901: neue Bindungen gehen in DASSELBE Kommando des Knotens — `testRefs` wird als Ganzes ersetzt.
        for (const b of plan.bindings) if (!byNode.has(b.testUid)) byNode.set(b.testUid, []);
        const ranAt = new Date().toISOString();
        const commands: MutateCommand[] = [...byNode].map(([uid, assignments]) => {
          const node = nodes.find((n) => n.uid === uid)!;
          const read = readTestRefs(node.attributes);
          const refs = read.state === 'bound' ? read.value : [];
          const neu = plan.bindings
            .filter((b) => b.testUid === uid)
            .map((b) => ({ file: b.file, tool: b.tool, result: b.result, ranAt, ...(b.evidence ? { evidence: b.evidence } : {}) }));
          return {
            op: 'update-node' as const,
            node: {
              uid,
              type: node.type,
              attributes: {
                testRefs: refs.map((r) => {
                  const hit = assignments.find((a) => samePath(r.file, a.file));
                  // Ein neuer Lauf ersetzt auch die Evidenz: ein altes Protokoll belegt das neue Ergebnis nicht.
                  if (hit) {
                    const { evidence: _alt, ...ohneEvidenz } = r;
                    return { ...ohneEvidenz, result: hit.result, ranAt, ...(hit.evidence ? { evidence: hit.evidence } : {}) };
                  }
                  if (!withdrawn.some((w) => w.testUid === uid && samePath(r.file, w.file))) return r;
                  const { result: _result, ranAt: _ranAt, evidence: _evidence, ...ohneErgebnis } = r;
                  return ohneErgebnis;
                }).concat(neu),
              },
            },
          };
        });
        const { result, states } = await harness.mutateWithStates({ commands });
        // Kein Audit-Bypass (CR-GC-232): der Ingest wird geloggt wie jeder gated Write.
        // Das Paar vorher/nachher liefert touchedUids an den Eintrag (CR-GC-1112), wie bei graph_mutate.
        await recordAudit({ consumerId: input.consumerId, result, commands, stamps: { states } });
        return GraphTestIngestAnswerSchema.parse({
          applied: result.success ? plan.assignments.length + plan.bindings.length : 0,
          assignments: plan.assignments,
          bindings: result.success ? plan.bindings : [],
          unresolved: plan.unresolved,
          withdrawn: result.success ? withdrawn : [],
          success: result.success,
          tier: result.tier,
          violations: result.violations,
          graphVersion: graphVersion(),
        });
      } });
    },
  } satisfies MCPTool<typeof GraphTestIngestInputSchema, GraphTestIngestAnswer>;
}

export function bindGraphTestReport(ctx: ToolPort) {
  const { harness, graphVersion, arbeitsmenge } = ctx;

  return {
    name: 'graph_test_report',
    description:
      'Verification report per REQ (CR-GC-327): which TESTs verify it, their testRef, and their ' +
      'result — with `not-run` as an EXPLICIT state for a TEST that never ran. No default to green, ' +
      'no omitted row. This is the honest reading of the VCRM: `hasVerifyTrace` says a verify edge ' +
      'exists, `passed` says every verifying TEST actually passed — the VCRM used to show one ✓ for ' +
      'both, so a reviewer read "verified" where the graph only claimed "linked" (72 of 72 REQ on ' +
      'this repo). The summary carries withVerifyTrace / passed / neverRun / failed side by side so ' +
      'the gap is a number, not a footnote. Read-only. SCOPE (CR-GC-613): answers over the uids ' +
      'this session WROTE (plus the REQ they satisfy); `umfang` sizes the slice taken and how many ' +
      'rows lie outside it. No write moves yet = whole model.',
    inputSchema: GraphTestReportInputSchema,
    async handler(_input) {
      const graph = harness.getGraph();
      const voll = verificationReport(graph);
      // CR-GC-613: die Antwort geht vorgabeweise ueber die ARBEITSMENGE der Sitzung, nicht ueber
      // das ganze Modell. Gemessen im Code-Test: 25.602 Zeichen fuer 81 REQ, von denen 70 nie
      // gelaufen waren — die Scheibe hatte ~10, und der Bericht kam NACH dem Export und loeste
      // gar nichts mehr aus. Ein Schritt ueber `satisfy`, weil ein Agent FUNCs realisiert, nicht REQ.
      const menge = mitGetragenenReq({ arbeitsmenge: await arbeitsmenge(), edges: graph.edges });
      const schnitt = schneide({ elemente: voll.requirements.map((r) => r.reqUid), arbeitsmenge: menge });
      const genommen = schnitt.genommen.map((i) => voll.requirements[i]);
      const { umfang } = schnitt;
      // Die Kopfzahlen gelten ueber GENAU die gelieferten Zeilen — sonst stuenden zwei Wahrheiten
      // in einer Antwort.
      return GraphTestReportAnswerSchema.parse({ requirements: genommen, summary: fasseZusammen(genommen), umfang, graphVersion: graphVersion() });
    },
  } satisfies MCPTool<typeof GraphTestReportInputSchema, GraphTestReportAnswer>;
}
