/**
 * SPIKE-GC-advisory-roundtrip-latency — wall-clock for the four real steps of
 * FCHAIN-advisory-roundtrip (read -> status -> propose -> apply), measured
 * in-process against a real disk Kuzu store (never :memory:, no mocks).
 *
 * Answers the open question behind REQ-responsiveness's <0.2s budget: that
 * REQ is scoped to "Draft-Apply + betroffener Subgraph" only (apply step,
 * bounded slice). This spike measures the FULL round an agent actually pays
 * per turn -- including status (evaluateRules, whole graph) and propose
 * (graph_suggest's suggestEdits, which re-evaluates ALL rules once per
 * firing Operator-class rule -- since CR-SM-292 for the Chebyshev score, before
 * that for the 6D metric vector) -- neither of which is
 * bounded to "the affected subgraph".
 *
 * Measured on a FIXED-SIZE input (FIXED_NODES, built from a frozen copy of the
 * real graph, cut to an exact node count), normalised to ms/node (CR-GC-400).
 * Same input every run, so a regression is the engine's. The live SSOT is not
 * measured here: its size moves with every node anyone adds, so the number had
 * no threshold, and at 3049 nodes it cost 61 s per run (CR-GC-1262).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, afterEach } from 'vitest';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { suggestEdits } from '@sigloch/se-engine';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { exportGraphJson } from '../src/projections/exporter.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';
import type { OntologyGraph } from '@sigloch/contracts/se';

/** Fixed scaling point. ~3x the live SSOT of 2026-08-22 (667 nodes) -- far
 *  enough out to expose the superlinear rule-evaluation cost, small enough
 *  to stay well inside the test timeout. */
const FIXED_NODES = 2000;

/** Zweiter fester Punkt, 4x kleiner — er dient als MASCHINEN-EICHUNG (siehe
 *  MAX_GROWTH_FACTOR), nicht als eigener Messwert. */
const SMALL_NODES = 500;

/**
 * ZWEI Schranken, weil zwei verschiedene Regressionen existieren — und weil eine
 * einzige Wanduhr-Zahl auf der falschen Maschine geeicht wird.
 *
 * Belegt (CI-Historie, drei Läufe am 2026-08-19/20): der GitHub-Runner brauchte
 * fuer denselben Eingang 33 416 / 40 391 / 44 633 ms, wo diese Maschine 31 745 ms
 * mass — Faktor 1,05 bis 1,41. Eine absolute ms/Knoten-Schranke, hier eng geeicht,
 * geht dort rot, ohne dass sich an der Engine etwas geaendert hat. Genau der Fehler,
 * den CR-GC-400 abschaffen will, nur eine Ebene hoeher.
 *
 * (1) MAX_GROWTH_FACTOR — die eigentliche Aussage. Kosten pro Knoten bei
 *     FIXED_NODES geteilt durch die bei SMALL_NODES, BEIDE in DIESEM Lauf auf
 *     DIESER Maschine gemessen: die Maschinengeschwindigkeit kuerzt sich heraus.
 *     Gemessen 2026-08-22: 4,60 / 2,27 = 2,03 bei 4x Groesse. Schranke 3,0.
 *     Faengt eine Verschlechterung der SKALIERUNG (die Regelauswertung wird
 *     ueberlinearer) — unabhaengig davon, wie schnell die Maschine ist.
 *
 * (2) MAX_MS_PER_NODE — grobe Deckelung gegen einen Konstant-Faktor, den ein
 *     Verhaeltnis per Konstruktion NICHT sieht (ein gleichmaessig 2x langsamerer
 *     Regelpfad laesst das Verhaeltnis unveraendert). Geeicht auf die LANGSAMSTE
 *     Maschine, die den Test faehrt: 4,60 lokal x 1,41 (CI, schlechtester
 *     beobachteter Fall) = 6,5 -> Schranke 10.
 *     EHRLICHE GRENZE: bei 1,4x Maschinen-Streuung kann diese Schranke nur
 *     Regressionen groesser als rund 2x melden. Das Feine leistet (1).
 *
 * Beide sind ENGINE-Schranken, keine Produktziele, und beide haengen an festen
 * Eingangsgroessen — kein Knoten, den jemand anlegt, bewegt sie.
 */
const MAX_GROWTH_FACTOR = 3.0;
const MAX_MS_PER_NODE = 10;

function makeConfig(repoRoot: string): HarnessConfig {
  return {
    repoRoot,
    scope: { workspaceId: 'spike-ws', systemId: 'graphcode' },
    consumerType: 'system',
    preCommitTimeout: 5000,
  };
}

interface RawGraph {
  elements: any[];
  traces: any[];
}

/**
 * Build a graph of EXACTLY `targetNodes` nodes from the real graph's shape:
 * repeat disambiguated copies until the count is reached, cut at the target,
 * keep only traces whose both endpoints survived the cut.
 *
 * Copy 0 is always complete (the live SSOT is smaller than FIXED_NODES), so
 * every id the test addresses -- e.g. FUNC-mutate -- is present untouched.
 * The node count is invariant to the live SSOT's size; edge count still
 * follows its density, which is why the assertion is per NODE and the edge
 * count is printed rather than bounded.
 */
function buildFixedSizeGraph(base: RawGraph, targetNodes: number): RawGraph {
  const elements: any[] = [];
  const traces: any[] = [];
  const copies = Math.ceil(targetNodes / base.elements.length);
  for (let i = 0; i < copies; i++) {
    const suffix = i === 0 ? '' : `-c${i}`;
    const remap = (id: string) => `${id}${suffix}`;
    for (const e of base.elements) elements.push({ ...e, id: remap(e.id) });
    for (const t of base.traces) traces.push({ ...t, source: remap(t.source), target: remap(t.target) });
  }
  const kept = elements.slice(0, targetNodes);
  const ids = new Set(kept.map((e) => e.id));
  return { elements: kept, traces: traces.filter((t) => ids.has(t.source) && ids.has(t.target)) };
}

/**
 * CR-GC-665: the base of the ASSERTING measurements is frozen, not the live SSOT. The promise above —
 * "same input every run, so a regression is the engine's" — held only for the node COUNT: the copies
 * were cut from the live model, so every model commit changed which elements sat in the cut copy and
 * which rules fired. Measured: ONE edge-less CR node (CR-GC-657) moved the 500→2000 growth factor from
 * under 3 to 3.4–3.6, with identical engine code (bisection over 18 model commits). The fixture is the
 * SSOT at 3fe69fd, the last state the full suite passed on. Refresh the fixture only together with a deliberate re-baseline of the thresholds.
 */
const BASIS_GRAPH: RawGraph = JSON.parse(
  readFileSync(join(process.cwd(), 'tests/fixtures/perf-basis.graph.json'), 'utf8'),
);

async function measureRound(harness: GraphCodeHarness, impactRootId: string) {
  // ① read -- graph_impact's own engine call
  const t0 = performance.now();
  await harness.impact({ rootId: impactRootId, depth: 2 });
  const readMs = performance.now() - t0;

  // ② status -- evaluateRules() against the whole in-memory graph
  const t1 = performance.now();
  harness.evaluateRules();
  const statusMs = performance.now() - t1;

  // ③ propose -- graph_suggest's actual internals (`suggestEdits`), the same call its
  // handler makes, minus the per-edit dryRun-gate loop (that's ④ apply's cost, below).
  //
  // CR-SM-292 / CR-GC-488: `targetFor` ist mit dem ℝ⁶-Ranking ersatzlos entfallen. Das
  // Ranking ist seither der Chebyshev-Score ueber die messenden Regeln — es braucht keinen
  // Zielvektor mehr, also auch keinen hier. Die gemessene Arbeit bleibt dieselbe Runde.
  const t2 = performance.now();
  const og = JSON.parse(exportGraphJson({ graph: harness.getGraph() })) as OntologyGraph;
  const suggestions = suggestEdits(og, { k: 5, layer: 'arch' });
  const proposeMs = performance.now() - t2;

  // ④ apply -- one dryRun mutate (gate-checks a trivial no-op-shaped edit,
  // nothing persisted) -- the same dryRun preview graph_suggest itself runs
  // per suggestion before ever reaching a real graph_mutate.
  const t3 = performance.now();
  await harness.mutate({ commands: [{ op: 'update-node', node: { uid: impactRootId, attributes: {} } }], dryRun: true });
  const applyMs = performance.now() - t3;

  return { readMs, statusMs, proposeMs, applyMs, totalMs: readMs + statusMs + proposeMs + applyMs, suggestionCount: suggestions.length };
}

function median(xs: number[]): number {
  const s = [...xs].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : (s[mid - 1] + s[mid]) / 2;
}

function report(label: string, rounds: Awaited<ReturnType<typeof measureRound>>[], nodes: number): number {
  const total = median(rounds.map((r) => r.totalMs));
  // eslint-disable-next-line no-console
  console.log(
    `[SPIKE ${label}] median total=${total.toFixed(1)}ms (${(total / nodes).toFixed(2)} ms/node) ` +
      `(read=${median(rounds.map((r) => r.readMs)).toFixed(1)}, ` +
      `status=${median(rounds.map((r) => r.statusMs)).toFixed(1)}, ` +
      `propose=${median(rounds.map((r) => r.proposeMs)).toFixed(1)}, ` +
      `apply=${median(rounds.map((r) => r.applyMs)).toFixed(1)}) ` +
      `suggestions=${rounds[0].suggestionCount}`,
  );
  return total;
}

describe('SPIKE-GC-advisory-roundtrip-latency', () => {
  let tmp: string;
  let harness: GraphCodeHarness;

  afterEach(async () => {
    await harness?.close();
    if (tmp) rmSync(tmp, { recursive: true, force: true });
  });

  /** Ein Messpunkt fester Groesse: eigener Store, messen, aufraeumen. */
  async function measureAt(nodes: number, label: string, runden = 3): Promise<number> {
    tmp = mkdtempSync(join(tmpdir(), `graphcode-spike-${nodes}-`));
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    harness = new GraphCodeHarness({ config: makeConfig(tmp), storage });
    await harness.initialize();
    await harness.importGraph(buildFixedSizeGraph(BASIS_GRAPH, nodes) as any);
    const rounds: Awaited<ReturnType<typeof measureRound>>[] = [];
    for (let i = 0; i < runden; i++) rounds.push(await measureRound(harness, 'FUNC-mutate'));
    const total = report(label, rounds, nodes);
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
    tmp = '';
    return total / nodes;
  }

  it(`Skalierung ${SMALL_NODES} -> ${FIXED_NODES} Knoten: feste Eingaenge, Maschine kuerzt sich raus`, async () => {
    // Aufwaermen, Wert verworfen (CR-GC-1262): die Schranke ist an einem warmen Prozess geeicht, weil bis
    // dahin ein Messpunkt am lebenden Modell davor lief. Kalt misst derselbe Code Faktor 2,9-3,2 statt 2,7-2,9.
    await measureAt(FIXED_NODES, `warmup, ${FIXED_NODES} nodes`, 1);
    const small = await measureAt(SMALL_NODES, `calibration, ${SMALL_NODES} nodes`);
    const big = await measureAt(FIXED_NODES, `fixed, ${FIXED_NODES} nodes`);
    const growth = big / small;
    // eslint-disable-next-line no-console
    console.log(
      `[SPIKE scaling] ${small.toFixed(2)} -> ${big.toFixed(2)} ms/node ` +
        `= Faktor ${growth.toFixed(2)} bei ${FIXED_NODES / SMALL_NODES}x Groesse ` +
        `(Schranken: Faktor < ${MAX_GROWTH_FACTOR}, absolut < ${MAX_MS_PER_NODE} ms/Knoten)`,
    );
    expect(growth).toBeLessThan(MAX_GROWTH_FACTOR);
    expect(big).toBeLessThan(MAX_MS_PER_NODE);
  }, 240_000);
});
