/**
 * TEST-code-conformance (CR-GC-206 → CR-GC-253) — graph↔code conformance as a
 * readiness rule: every realRef/testRefs entry in the committed SSOT resolves against
 * the real src tree (TypeScript compiler parser, not a substring match), and a
 * broken binding surfaces as RC-01/RC-02 in the readiness report (gates/dashboard),
 * not just in a side report. Rules live in @sigloch/contracts; this exercises
 * graphcode's extractor + wiring.
 *
 * Seeds the real docs/graph/graphcode.graph.json into a disk Kuzu store through
 * the gate. Real disk Kuzu (tmp dir, never :memory:). No mocks.
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { GraphCodeHarness } from '../src/kernel/harness.js';
import { openMeasured, type Measured } from '../src/surface/measured.js';
import { extractCodeFacts, extractImportEdges, conformanceEvaluation, toOntologyGraph } from '../src/kernel/conformance.js';
import { evaluateAll, readinessOf } from '../src/kernel/evaluation.js';
import { elementToNode } from '../src/kernel/element-node.js';
import { ALL_RULE_DEFS, evaluateAllRules, DEFAULT_METRIC_POLICY } from '@sigloch/contracts/se';
import type { HarnessConfig } from '@sigloch/contracts/harness';

const REPO_ROOT = join(__dirname, '..');

function makeConfig(repoRoot: string): HarnessConfig {
  return { repoRoot, scope: { workspaceId: 'test-ws', systemId: 'graphcode' }, consumerType: 'system', preCommitTimeout: 5000 };
}

describe('TEST-code-conformance: realRef/testRefs resolve as RC readiness rules (CR-GC-253)', () => {
  let measured: Measured;
  let harness: GraphCodeHarness;
  /** Kratzverzeichnis fuer Datei-Fixtures — nichts mit dem Store zu tun (CR-GC-492). */
  let scratch: string;

  beforeAll(async () => {
    // CR-GC-492: Wurzel ECHT (Config + realRef-Aufloesung), Store im Wegwerf-Verzeichnis
    // (CR-GC-218 — der Live-Store gehoert einem laufenden Dev-Server). Der Handaufbau davor
    // fiel dabei still auf DEFAULT_CONFIG statt auf graphcode.config.jsonc.
    measured = await openMeasured({
      graph: join(REPO_ROOT, 'docs', 'graph', 'graphcode.graph.json'),
      repoRoot: REPO_ROOT,
      systemId: 'graphcode',
      workspaceId: 'test-ws',
    });
    harness = measured.harness;
    scratch = mkdtempSync(join(tmpdir(), 'graphcode-conformance-scratch-'));
  });

  afterAll(async () => {
    await measured.close();
    rmSync(scratch, { recursive: true, force: true });
  });

  it('CR-GC-492: geurteilt wird mit der Config des Repos, nicht mit Startwerten', () => {
    expect(measured.provenance.policy.source).toBe('file');
  });

  it('extracts facts for every referenced file and the SSOT graph is RC-clean', () => {
    const facts = extractCodeFacts(harness.getGraph(), REPO_ROOT);
    const files = Object.values(facts.files);
    // We actually parsed a real population, symbols included.
    expect(files.length).toBeGreaterThan(20);
    expect(files.filter((f) => f.exists && f.declaredSymbols.length > 0).length).toBeGreaterThan(15);
    // No phantom/broken binding in the committed graph: zero RC-01/02/03. Gefiltert wird nach
    // REGEL, nicht nach Schwere (CR-GC-640): seit CR-SM-353 sind alle RC-Regeln `warning`, und
    // der fruehere Filter `severity === 'error'` war damit leer — er haette jede kaputte Bindung
    // durchgewinkt. RC-04/05 sind Indikatoren und werden separat geprueft (CR-211/212).
    const v = conformanceEvaluation(harness).violations;
    expect(v.filter((x) => ['RC-01', 'RC-02', 'RC-03'].includes(x.ruleId))).toEqual([]);
    // CR-GC-640 / CR-SM-358: RC-08 war 5 (AuditStats, GraphDelta, OntologyJson, RejectedTrace,
    // SteeringSnapshot an TS-Typen gebunden). CR-GC-644 hat sie zu Zod-Schemas gemacht — jeder
    // Vertrag dieses Modells ist zur Laufzeit pruefbar, und das bleibt so.
    // RC-09 = 0: jeder lokal gebundene Zod-Vertrag wird nur in seiner modellierten Datei geparst.
    expect(v.filter((x) => x.ruleId === 'RC-08')).toEqual([]);
    expect(v.filter((x) => x.ruleId === 'RC-09')).toEqual([]);
    // CR-GC-1067: jede Testdatei gehoert einem TEST oder steht mit Grund in tests/testdateien-ausnahmen.json.
    expect(v.filter((x) => x.ruleId === 'RC-14')).toEqual([]);
    // CR-GC-643: dazu gehoeren die Attributvertraege. Vor der Umstellung auf den Familienleser
    // (CR-SM-360) parsten 6 graphcode-Dateien `TestRefsSchema` und 3 `RealRefSchema` selbst —
    // gemessen an diesem Modell (RC-09 = 2), sobald SCHEMA-test-refs / SCHEMA-real-ref darin standen.
  });

  // CR-SM-262: RC-06 haengt VOLLSTAENDIG an diesem Extraktor. Ohne `declaredDependencies` ist
  // die Regel per Vertrag stumm (s. `CodeFactsSchema`) — ein Extraktor, der das Feld nicht
  // fuellt, macht sie zu totem Code, ohne dass irgendetwas rot wuerde. Deshalb hier und nicht
  // nur drueben in contracts.
  it('liest die deklarierten Dependencies aus der package.json — der Eingang fuer RC-06', () => {
    const facts = extractCodeFacts(harness.getGraph(), REPO_ROOT);
    expect(facts.declaredDependencies).toBeDefined();
    // Die Familie selbst muss drinstehen, sonst liest die Regel die falsche Datei.
    expect(facts.declaredDependencies).toContain('@sigloch/contracts');
    // devDependencies zaehlen mit — vitest steht dort, nicht in dependencies.
    expect(facts.declaredDependencies).toContain('vitest');
  });

  it('kein Repo = nicht nachgesehen: `undefined`, nicht die leere Liste', () => {
    // Die Unterscheidung ist die ganze Sicherung gegen einen Massenbefund: "gar nicht
    // nachgesehen" darf nicht als "deklariert nichts" gelesen werden.
    expect(extractCodeFacts(harness.getGraph(), join(scratch, 'kein-repo')).declaredDependencies)
      .toBeUndefined();
  });

  it('faengt eine externe Bindung an ein Paket, das es nicht gibt → RC-06 (nicht vacuous)', () => {
    // Der historische Fall, nachgestellt: bis CR-SM-262 trug `SCHEMA-metric-vector` genau diese
    // Bindung, und `@sigloch/se-optimizer` gibt es seit CR-SM-248 nicht mehr. Ohne diesen Fall
    // waere der Sauber-Test unten auch dann gruen, wenn die Regel gar nicht laeuft.
    const g = harness.getGraph();
    const target = g.nodes.find((n) => n.attributes?.external === true) ?? g.nodes[0];
    const broken: typeof g = {
      nodes: g.nodes.map((n) =>
        n.uid === target.uid
          ? {
              ...n,
              attributes: {
                ...n.attributes,
                external: true,
                realRef: { file: 'packages/se-optimizer/src/metrics.ts', symbol: 'MetricVector', lang: 'ts' },
              },
            }
          : n,
      ),
      edges: g.edges,
    };
    const violations = conformanceEvaluation({ getGraph: () => broken, getRepoRoot: () => REPO_ROOT }).violations;
    expect(
      violations.some((v) => v.ruleId === 'RC-06' && v.elementId === target.uid && /@sigloch\/se-optimizer/.test(v.message)),
    ).toBe(true);
  });

  it('das committete Selbstmodell ist RC-06-sauber — jede externe Bindung nennt ein Paket, das es gibt', () => {
    const rc06 = conformanceEvaluation(harness).violations.filter((v) => v.ruleId === 'RC-06');
    // Die Null ist der REPARIERTE Zustand: vor CR-SM-262 trug `SCHEMA-metric-vector` eine
    // Bindung an `packages/se-optimizer/`, ein Paket, das CR-SM-248 aufgeloest hat.
    expect(rc06.map((v) => `${v.elementId}: ${v.message}`)).toEqual([]);
  });

  it('liefert crFiles aus docs/cr — der Eingang fuer RC-07 (CR-SM-329)', () => {
    const facts = extractCodeFacts(harness.getGraph(), REPO_ROOT);
    // Ein geschlossener CR dieses Repos, am Verzeichnis abgelesen — nicht aus dem Knoten.
    expect(facts.crFiles?.['CR-GC-533']).toBe('done');
    expect(Object.keys(facts.crFiles ?? {}).every((id) => /-\d+$/.test(id))).toBe(true);
    // Ohne docs/cr: nicht nachgesehen, nicht "keine CRs".
    expect(extractCodeFacts(harness.getGraph(), join(scratch, 'kein-repo')).crFiles).toBeUndefined();
  });

  it('catches a realRef pointing at a symbol that is not declared → RC-01 (not vacuous)', () => {
    const g = harness.getGraph();
    const broken: typeof g = {
      nodes: g.nodes.map((n) =>
        n.uid === 'FUNC-mutate'
          ? { ...n, attributes: { ...n.attributes, realRef: { file: 'src/kernel/harness.ts', symbol: 'definitelyNotASymbol', lang: 'ts' } } }
          : n,
      ),
      edges: g.edges,
    };
    const violations = conformanceEvaluation({ getGraph: () => broken, getRepoRoot: () => REPO_ROOT }).violations;
    expect(
      violations.some((v) => v.ruleId === 'RC-01' && v.elementId === 'FUNC-mutate' && /not declared/.test(v.message)),
    ).toBe(true);
  });

  it('broken binding surfaces in the readiness report: violationsByRule + held at the mark of its rule', () => {
    const g = harness.getGraph();
    const broken: typeof g = {
      nodes: g.nodes.map((n) =>
        n.uid === 'FUNC-mutate'
          ? { ...n, attributes: { ...n.attributes, realRef: { file: 'src/deleted-file.ts', symbol: 'gone', lang: 'ts' } } }
          : n,
      ),
      edges: g.edges,
    };
    // CR-GC-489: derselbe Ausdruck, den die Produktion schreibt (`report.ts`, graph_readiness).
    // Vorher stand hier `scoreReadinessWithConformance` — ein Wrapper, dessen einziger Aufrufer
    // dieser Test war, waehrend fuenf Produktionsstellen seinen Rumpf inline schrieben.
    const port = (graph: typeof g) => ({
      evaluateRules: () => harness.evaluateRules(),
      getGraph: () => graph,
      getRepoRoot: () => REPO_ROOT,
      // CR-GC-428: die Auswertung weist auch aus, welche Regeln der geladene
      // Katalog NICHT führt — dafür braucht sie ihn.
      getLoadedRuleIds: () => harness.getLoadedRuleIds(),
    });
    // Gegen den unveraenderten Graphen gemessen, nicht gegen eine feste Zahl: ob das committete Modell
    // selbst RC-sauber ist, prueft der Fall oben — hier zaehlt nur, dass die EINE gebrochene Bindung ankommt.
    const vorher = readinessOf(evaluateAll(port(g))).violationsByRule['RC-01'] ?? 0;
    const report = readinessOf(evaluateAll(port(broken)));
    expect(report.violationsByRule['RC-01']).toBe(vorher + 1);
    // WHICH mark RC-01 lies before is the catalog's business, not this test's (CR-GC-312: naming
    // a gate here is how the model drifted from contracts on 21 rules while every test stayed
    // green) — it is read from the rule definition. What this test asserts is the
    // conformance→readiness wiring: the broken binding is one of the findings that HOLD that mark.
    const markId = ALL_RULE_DEFS.find((r) => r.id === 'RC-01')!.mark!;
    const mark = report.marks.find((m) => m.id === markId)!;
    expect(mark.reached).toBe(false);
    expect(mark.holding.some((h) => h.ruleId === 'RC-01' && h.elementId === 'FUNC-mutate')).toBe(true);
  });

  it('resolves .mjs and .jsx realRefs and vitest case names (gve reality)', () => {
    const dir = join(scratch, 'jsrepo');
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'src', 'widget.jsx'), 'export function Widget() { return <div/>; }\n');
    writeFileSync(join(dir, 'src', 'util.mjs'), 'export const computeThing = () => 42;\n');
    writeFileSync(
      join(dir, 'src', 'util.test.mjs'),
      "import { it } from 'vitest';\ndescribe('util', () => { it('computes the thing', () => {}); });\n",
    );
    const graph = {
      nodes: [
        { uid: 'FUNC-w', type: 'FUNC', name: 'w', description: '', attributes: { realRef: { file: 'src/widget.jsx', symbol: 'Widget', lang: 'js' } } },
        { uid: 'FUNC-u', type: 'FUNC', name: 'u', description: '', attributes: { realRef: { file: 'src/util.mjs', symbol: 'computeThing', lang: 'js' } } },
        { uid: 'TEST-u', type: 'TEST', name: 't', description: '', attributes: { testRefs: [{ file: 'src/util.test.mjs', case: 'computes the thing', tool: 'vitest' }] } },
      ],
      edges: [],
    };
    expect(conformanceEvaluation({ getGraph: () => graph, getRepoRoot: () => dir }).violations).toEqual([]);
    // Renamed case → RC-02.
    const renamed = {
      ...graph,
      nodes: graph.nodes.map((n) =>
        n.uid === 'TEST-u' ? { ...n, attributes: { testRefs: [{ file: 'src/util.test.mjs', case: 'renamed', tool: 'vitest' }] } } : n,
      ),
    };
    const v = conformanceEvaluation({ getGraph: () => renamed, getRepoRoot: () => dir }).violations;
    expect(v).toHaveLength(1);
    expect(v[0].ruleId).toBe('RC-02');
  });
});

// ── CR-211: realRef resolution (RC-03) + usage (RC-04) end-to-end ──────────
describe('TEST-schema-conformance: realRef resolves + is parsed at its interface (CR-211)', () => {
  let dir: string;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'graphcode-schema-conf-'));
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(join(dir, 'src', 'schema.ts'), "import { z } from 'zod';\nexport const EventSchema = z.object({ id: z.string() });\n");
    // Realized FUNC file that imports AND parses the schema.
    writeFileSync(
      join(dir, 'src', 'handler.ts'),
      "import { EventSchema } from './schema.js';\nexport function handle(raw: unknown) { return EventSchema.parse(raw); }\n",
    );
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  // SCHEMA-a defined by FLOW-x; FUNC-a produces FLOW-x and is realized in handler.ts.
  const wiredGraph = (schemaSymbol: string) => ({
    nodes: [
      { uid: 'SCHEMA-a', type: 'SCHEMA', name: 'evt', description: '', attributes: { realRef: { file: 'src/schema.ts', symbol: schemaSymbol } } },
      { uid: 'FLOW-x', type: 'FLOW', name: 'flow', description: '', attributes: {} },
      { uid: 'FUNC-a', type: 'FUNC', name: 'fn', description: '', attributes: { realRef: { file: 'src/handler.ts', symbol: 'handle' } } },
    ],
    edges: [
      { sourceId: 'FUNC-a', targetId: 'FLOW-x', edgeType: 'io', attributes: {} },
      { sourceId: 'FLOW-x', targetId: 'SCHEMA-a', edgeType: 'relation', attributes: {} },
    ],
  });

  it('extracts importedSymbols + parsedSymbols from the realized FUNC file', () => {
    const facts = extractCodeFacts(wiredGraph('EventSchema'), dir);
    const handler = facts.files['src/handler.ts'];
    expect(handler.importedSymbols).toContain('EventSchema');
    expect(handler.parsedSymbols).toContain('EventSchema');
  });

  it('bound schema, imported+parsed at the interface → RC-clean', () => {
    expect(conformanceEvaluation({ getGraph: () => wiredGraph('EventSchema'), getRepoRoot: () => dir }).violations).toEqual([]);
  });

  it('realRef symbol not a declared export → RC-03 error', () => {
    const v = conformanceEvaluation({ getGraph: () => wiredGraph('GoneSchema'), getRepoRoot: () => dir }).violations;
    expect(v.some((x) => x.ruleId === 'RC-03' && x.elementId === 'SCHEMA-a')).toBe(true);
  });

  it('parse call removed from the interface file → RC-04 warning', () => {
    // Rewrite handler.ts to import but never parse.
    writeFileSync(
      join(dir, 'src', 'handler.ts'),
      "import { EventSchema } from './schema.js';\nexport function handle(raw: unknown) { void EventSchema; return raw; }\n",
    );
    const v = conformanceEvaluation({ getGraph: () => wiredGraph('EventSchema'), getRepoRoot: () => dir }).violations;
    expect(v.some((x) => x.ruleId === 'RC-04' && x.elementId === 'SCHEMA-a' && x.severity === 'warning')).toBe(true);
    expect(v.some((x) => x.ruleId === 'RC-03')).toBe(false); // resolution still fine
  });
});

// ── CR-GC-640: der Extraktor liefert zodSymbols + fileScope fuer RC-08/RC-09 (CR-SM-358) ──
// P6 im Kleinen: bootstrap.ts parst den Vertrag selbst, ohne dass eine Bindung auf die Datei
// zeigt. Nur ein Lauf ueber ALLE Dateien sieht ihn — genau die Luecke, durch die CR-GC-627
// den zweiten Weg stehen liess.
describe('TEST-contract-door: zodSymbols, fileScope, RC-08 und RC-09 end-to-end (CR-GC-640)', () => {
  let dir: string;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'graphcode-contract-door-'));
    mkdirSync(join(dir, 'src'), { recursive: true });
    writeFileSync(
      join(dir, 'src', 'schema.ts'),
      [
        "import { z } from 'zod';",
        'export const EventSchema = z.object({ id: z.string() });',
        'export const WideEventSchema = EventSchema.extend({ at: z.string() });',
        'export type Event = z.infer<typeof EventSchema>;',
        'export interface Plain { id: string }',
        'const internalSchema = z.string();',
        'export function helper() { return internalSchema.parse(1); }',
        '',
      ].join('\n'),
    );
    writeFileSync(
      join(dir, 'src', 'handler.ts'),
      "import { EventSchema } from './schema.js';\nexport function handle(raw: unknown) { return EventSchema.parse(raw); }\n",
    );
    writeFileSync(
      join(dir, 'src', 'bootstrap.ts'),
      "import { EventSchema } from './schema.js';\nexport function kaltstart(raw: unknown) { return EventSchema.parse(raw); }\n",
    );
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const graph = (symbol: string) => ({
    nodes: [
      { uid: 'SCHEMA-a', type: 'SCHEMA', name: 'evt', description: '', attributes: { realRef: { file: 'src/schema.ts', symbol } } },
      { uid: 'FLOW-x', type: 'FLOW', name: 'flow', description: '', attributes: {} },
      { uid: 'FUNC-a', type: 'FUNC', name: 'fn', description: '', attributes: { realRef: { file: 'src/handler.ts', symbol: 'handle' } } },
    ],
    edges: [
      { sourceId: 'FUNC-a', targetId: 'FLOW-x', edgeType: 'io', attributes: {} },
      { sourceId: 'FLOW-x', targetId: 'SCHEMA-a', edgeType: 'relation', attributes: {} },
    ],
  });

  it('zodSymbols: exportierte Zod-Konstanten, auch abgeleitete — keine Typen, keine internen', () => {
    const facts = extractCodeFacts(graph('EventSchema'), dir);
    expect(facts.files['src/schema.ts'].zodSymbols?.sort()).toEqual(['EventSchema', 'WideEventSchema']);
  });

  it('fileScope all: auch die Datei, auf die keine Bindung zeigt, steht in den Fakten', () => {
    const facts = extractCodeFacts(graph('EventSchema'), dir);
    expect(facts.fileScope).toBe('all');
    expect(facts.files['src/bootstrap.ts']?.parsedSymbols).toContain('EventSchema');
  });

  it('RC-09: bootstrap.ts parst den Vertrag, das Modell kennt es nicht als Uebersetzer', () => {
    const v = conformanceEvaluation({ getGraph: () => graph('EventSchema'), getRepoRoot: () => dir }).violations;
    const rc09 = v.filter((x) => x.ruleId === 'RC-09');
    expect(rc09).toHaveLength(1);
    expect(rc09[0].elementId).toBe('SCHEMA-a');
    expect(rc09[0].message).toContain('src/bootstrap.ts');
    expect(rc09[0].message).not.toContain('src/handler.ts');
  });

  it('RC-08: ein an den Typ gebundenes SCHEMA meldet sich, und nur mit RC-08', () => {
    const v = conformanceEvaluation({ getGraph: () => graph('Event'), getRepoRoot: () => dir }).violations;
    expect(v.filter((x) => x.ruleId === 'RC-08').map((x) => x.elementId)).toEqual(['SCHEMA-a']);
    expect(v.some((x) => x.ruleId === 'RC-04' || x.ruleId === 'RC-09')).toBe(false);
  });
});

// ── CR-212: cross-module import drift (RC-05) end-to-end ─────────────────────
describe('TEST-import-drift: extractImportEdges + RC-05 (CR-212)', () => {
  let dir: string;

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'graphcode-drift-'));
    mkdirSync(join(dir, 'src', 'a'), { recursive: true });
    mkdirSync(join(dir, 'src', 'b'), { recursive: true });
    // src/a/x.ts imports src/b/y.ts (via .js specifier, NodeNext) and node_modules 'zod'.
    writeFileSync(join(dir, 'src', 'b', 'y.ts'), 'export const y = 1;\n');
    writeFileSync(join(dir, 'src', 'a', 'x.ts'), "import { y } from '../b/y.js';\nimport { z } from 'zod';\nexport const x = y + Number(!!z);\n");
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const driftGraph = (documented: boolean) => ({
    nodes: [
      { uid: 'MOD-A', type: 'MOD', name: 'A', description: '', attributes: { path: 'src/a' } },
      { uid: 'MOD-B', type: 'MOD', name: 'B', description: '', attributes: { path: 'src/b' } },
      { uid: 'FUNC-a', type: 'FUNC', name: 'a', description: '', attributes: { realRef: { file: 'src/a/x.ts', symbol: 'x' } } },
      { uid: 'FUNC-b', type: 'FUNC', name: 'b', description: '', attributes: { realRef: { file: 'src/b/y.ts', symbol: 'y' } } },
      ...(documented ? [{ uid: 'FLOW-x', type: 'FLOW', name: 'f', description: '', attributes: {} }] : []),
    ],
    edges: [
      { sourceId: 'FUNC-a', targetId: 'MOD-A', edgeType: 'allocate', attributes: {} },
      { sourceId: 'FUNC-b', targetId: 'MOD-B', edgeType: 'allocate', attributes: {} },
      ...(documented
        ? [
            { sourceId: 'FUNC-b', targetId: 'FLOW-x', edgeType: 'io', attributes: {} },
            { sourceId: 'FLOW-x', targetId: 'FUNC-a', edgeType: 'io', attributes: {} },
          ]
        : []),
    ],
  });

  it('extractImportEdges resolves the .js→.ts relative import, skips node_modules', () => {
    const edges = extractImportEdges(dir);
    expect(edges).toContainEqual({ from: 'src/a/x.ts', to: 'src/b/y.ts' });
    expect(edges.some((e) => /node_modules|zod/.test(e.to))).toBe(false);
  });

  it('ITEM-2026-948: no edge from a co-located test file, no edge to a non-code target', () => {
    writeFileSync(join(dir, 'src', 'a', 'x.test.ts'), "import { x } from './x.js';\nimport { y } from '../b/y.js';\n");
    writeFileSync(join(dir, 'src', 'b', 'y.spec.ts'), "import { y } from './y.js';\n");
    writeFileSync(join(dir, 'src', 'a', 'x.css'), '.x {}\n');
    writeFileSync(join(dir, 'src', 'a', 'w.ts'), "import './x.css';\nexport const w = 1;\n");
    const edges = extractImportEdges(dir);
    expect(edges.some((e) => /\.(test|spec)\./.test(e.from))).toBe(false);
    expect(edges.some((e) => e.to.endsWith('.css'))).toBe(false);
    // RC-02 still sees the test file: the file scan is not narrowed, only the import graph.
    expect(Object.keys(extractCodeFacts({ nodes: [], edges: [] } as never, dir).files)).toContain('src/a/x.test.ts');
  });

  it('undocumented cross-MOD import → RC-05 warning with evidence', () => {
    const v = conformanceEvaluation({ getGraph: () => driftGraph(false), getRepoRoot: () => dir }).violations;
    const rc05 = v.filter((x) => x.ruleId === 'RC-05');
    expect(rc05).toHaveLength(1);
    expect(rc05[0].elementId).toBe('MOD-A');
    expect(rc05[0].message).toContain('src/a/x.ts → src/b/y.ts');
  });

  it('same import once the graph documents the MOD adjacency (io FLOW) → no RC-05', () => {
    const v = conformanceEvaluation({ getGraph: () => driftGraph(true), getRepoRoot: () => dir }).violations;
    expect(v.some((x) => x.ruleId === 'RC-05')).toBe(false);
  });
});

// ── CR-GC-683: monorepo — workspace roots + package-name imports (ITEM-2026-598) ──
describe('TEST-import-drift-monorepo: workspace packages are scanned and resolved (CR-GC-683)', () => {
  let dir: string;

  beforeAll(() => {
    // No top-level src/. packages/app imports packages/lib by NAME, once through the
    // exports subpath (dist → src) and once through the package root; `zod` stays external.
    dir = mkdtempSync(join(tmpdir(), 'graphcode-monorepo-'));
    writeFileSync(join(dir, 'package.json'), JSON.stringify({ name: 'mono', workspaces: ['packages/*'] }));
    mkdirSync(join(dir, 'packages', 'lib', 'src', 'se'), { recursive: true });
    mkdirSync(join(dir, 'packages', 'app', 'src'), { recursive: true });
    writeFileSync(
      join(dir, 'packages', 'lib', 'package.json'),
      JSON.stringify({
        name: '@x/lib',
        exports: { '.': { types: './dist/index.d.ts', default: './dist/index.js' }, './se': { default: './dist/se/index.js' } },
      }),
    );
    writeFileSync(join(dir, 'packages', 'lib', 'src', 'index.ts'), 'export const root = 1;\n');
    writeFileSync(join(dir, 'packages', 'lib', 'src', 'se', 'index.ts'), 'export const se = 1;\n');
    writeFileSync(join(dir, 'packages', 'app', 'package.json'), JSON.stringify({ name: '@x/app' }));
    writeFileSync(
      join(dir, 'packages', 'app', 'src', 'main.ts'),
      "import { se } from '@x/lib/se';\nimport { root } from '@x/lib';\nimport { z } from 'zod';\nexport const m = se + root + Number(!!z);\n",
    );
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const monoGraph = () => ({
    nodes: [
      { uid: 'MOD-app', type: 'MOD', name: 'app', description: '', attributes: { path: 'packages/app' } },
      { uid: 'MOD-lib', type: 'MOD', name: 'lib', description: '', attributes: { path: 'packages/lib' } },
      // CR-GC-748: ein offener Auftrag — der Bau ist eroeffnet, die Abgleichregeln (Stufe 12) sind faellig.
      // So haengt der Fall nicht daran, ob RC-05 auf den Bau wartet (im Katalog offen, CR-SM-395 §10.8).
      { uid: 'CR-1', type: 'CR', name: 'Bauauftrag', description: '', attributes: { status: 'open' } },
    ],
    edges: [],
  });

  it('package-name imports resolve to the SOURCE file of the workspace package; externals stay out', () => {
    const edges = extractImportEdges(dir);
    expect(edges).toContainEqual({ from: 'packages/app/src/main.ts', to: 'packages/lib/src/se/index.ts' });
    expect(edges).toContainEqual({ from: 'packages/app/src/main.ts', to: 'packages/lib/src/index.ts' });
    expect(edges.some((e) => /zod|node_modules|dist/.test(e.to))).toBe(false);
  });

  it('every workspace src/ is scanned — fileScope all, unreferenced files present', () => {
    const facts = extractCodeFacts(monoGraph(), dir);
    expect(facts.fileScope).toBe('all');
    expect(Object.keys(facts.files)).toEqual(
      expect.arrayContaining(['packages/app/src/main.ts', 'packages/lib/src/index.ts', 'packages/lib/src/se/index.ts']),
    );
  });

  it('the undocumented cross-package import surfaces as RC-05 (was blind: 0 endpoints)', () => {
    const v = conformanceEvaluation({ getGraph: monoGraph, getRepoRoot: () => dir }).violations;
    const rc05 = v.filter((x) => x.ruleId === 'RC-05');
    expect(rc05).toHaveLength(1);
    expect(rc05[0].elementId).toBe('MOD-app');
    expect(rc05[0].message).toContain('packages/app/src/main.ts → packages/lib/src/se/index.ts');
  });
});

// ---------------------------------------------------------------------------
// CR-SM-240 follow-through — why the canonical sort in `toOntologyGraph` stays.
// ---------------------------------------------------------------------------

describe('toOntologyGraph: the canonical order pins the VIOLATION SEQUENCE (CR-SM-240)', () => {
  const raw = JSON.parse(readFileSync(join(REPO_ROOT, 'docs/graph/graphcode.graph.json'), 'utf8')) as {
    elements: Record<string, unknown>[];
    traces: { source: string; target: string; type: string }[];
  };

  const asGraph = (elements: Record<string, unknown>[], traces: typeof raw.traces) =>
    ({
      nodes: elements.map(elementToNode),
      edges: traces.map((t) => ({ sourceId: t.source, targetId: t.target, edgeType: t.type, attributes: {} })),
    }) as unknown as Parameters<typeof toOntologyGraph>[0];

  it('a permuted input yields the identical violation SEQUENCE, not just the same set', () => {
    // The sort's original justification — the ℝ⁶ metrics — is gone: that bug was in
    // @sigloch/se-optimizer (today @sigloch/se-engine) and is fixed at the source in
    // 0.5.0. What remains is
    // this: `rules_get_violations`, the readiness report and the audit record all emit the
    // stream in order, and the store guarantees no row order. Measured on the repo
    // graph: WITHOUT the sort the set stays identical and the sequence does not.
    // If this test ever becomes trivially true, the sort may go.
    const inOrder = evaluateAllRules(toOntologyGraph(asGraph(raw.elements, raw.traces)), DEFAULT_METRIC_POLICY);
    const reversed = evaluateAllRules(
      toOntologyGraph(asGraph([...raw.elements].reverse(), [...raw.traces].reverse())),
      DEFAULT_METRIC_POLICY,
    );
    const key = (v: { rule_id: string; element_id: string }) => `${v.rule_id}|${v.element_id}`;
    expect(inOrder.length).toBeGreaterThan(0);
    expect(reversed.map(key)).toEqual(inOrder.map(key));
  });
});

// ── CR-GC-1067: testFiles + testFileExemptions → RC-14 ──
describe('TEST-code-conformance: testFiles und Ausnahmeliste speisen RC-14 (CR-GC-1067)', () => {
  let dir: string;
  const exemptionsPath = () => join(dir, 'tests', 'testdateien-ausnahmen.json');
  const facts = (root = dir) => extractCodeFacts({ nodes: [], edges: [] } as never, root);

  beforeAll(() => {
    dir = mkdtempSync(join(tmpdir(), 'graphcode-rc14-'));
    mkdirSync(join(dir, 'src'), { recursive: true });
    mkdirSync(join(dir, 'tests'), { recursive: true });
    writeFileSync(join(dir, 'src', 'x.ts'), 'export const x = 1;\n');
    writeFileSync(join(dir, 'src', 'x.spec.ts'), "import { x } from './x.js';\nvoid x;\n");
    writeFileSync(join(dir, 'tests', 'a.test.ts'), 'export {};\n');
    writeFileSync(join(dir, 'tests', 'b.test.ts'), 'export {};\n');
    writeFileSync(join(dir, 'tests', 'helper.ts'), 'export {};\n');
  });
  afterAll(() => rmSync(dir, { recursive: true, force: true }));

  const graph = () => ({
    nodes: [
      { uid: 'SYS-s', type: 'SYS', name: 's', description: '', attributes: {} },
      { uid: 'TEST-a', type: 'TEST', name: 'a', description: '', attributes: { testRefs: [{ file: 'tests/a.test.ts', tool: 'vitest' }] } },
    ],
    edges: [],
  });
  const rc14 = () =>
    conformanceEvaluation({ getGraph: () => graph(), getRepoRoot: () => dir } as never).violations.filter((v) => v.ruleId === 'RC-14');

  it('testFiles lists test files of tests/ and the source roots, not plain sources', () => {
    expect(facts().testFiles).toEqual(['src/x.spec.ts', 'tests/a.test.ts', 'tests/b.test.ts']);
  });

  it('without tests/ and source roots testFiles stays undefined', () => {
    const empty = mkdtempSync(join(tmpdir(), 'graphcode-rc14-empty-'));
    try {
      expect(facts(empty).testFiles).toBeUndefined();
    } finally {
      rmSync(empty, { recursive: true, force: true });
    }
  });

  it('the exemption list is read; without the file the field is absent', () => {
    expect(facts().testFileExemptions).toBeUndefined();
    writeFileSync(exemptionsPath(), JSON.stringify({ 'src/x.spec.ts': 'Hilfsmessung' }));
    try {
      expect(facts().testFileExemptions).toEqual({ 'src/x.spec.ts': 'Hilfsmessung' });
    } finally {
      rmSync(exemptionsPath());
    }
  });

  it('an empty reason aborts with the path; broken JSON too', () => {
    try {
      writeFileSync(exemptionsPath(), JSON.stringify({ 'src/x.spec.ts': '' }));
      expect(() => facts()).toThrow(/tests\/testdateien-ausnahmen\.json/);
      writeFileSync(exemptionsPath(), '{ nope');
      expect(() => facts()).toThrow(/tests\/testdateien-ausnahmen\.json/);
    } finally {
      rmSync(exemptionsPath(), { force: true });
    }
  });

  it('end to end: RC-14 names the unbound test files, not the bound one', () => {
    const v = rc14();
    expect(v).toHaveLength(2);
    expect(v.some((x) => x.message.includes('src/x.spec.ts'))).toBe(true);
    expect(v.some((x) => x.message.includes('tests/b.test.ts'))).toBe(true);
    expect(v.some((x) => x.message.includes('tests/a.test.ts'))).toBe(false);
  });
});
