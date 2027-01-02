/**
 * TEST-selective-test-audit (CR-GC-381) — der Auswahl-Resolver und sein Messinstrument.
 *
 * Zwei Dinge werden hier abgesichert, und beide sind schon einmal schiefgegangen:
 *
 * 1. **Ein Traversal, zwei Aufrufer.** `graph_tests` löst über den Kuzu-Store auf, das
 *    Audit über den committeten Snapshot. Wären das zwei Implementierungen, könnte die
 *    Messung grün melden, was der Produktionspfad anders sieht. Der Paritätstest fährt
 *    denselben ChangeSet über beide Wege gegen dieselbe Fixture.
 *
 * 2. **Eine leere Auswahl ist kein grüner Lauf.** Genau das tut `graph_tests` heute noch,
 *    wenn nichts auflösbar ist (`vitest run --passWithNoTests`, gemessen an `src/upgrade.ts`
 *    im Spike). Die Auswahl-Policy des Audits muss bei jeder nicht auflösbaren Datei den
 *    VOLLLAUF liefern — nicht die leere Menge.
 *
 * Realer Disk-Kuzu (temp dir, nie `:memory:`), realer Snapshot, reales Repo. Keine Mocks,
 * keine festen Datei-Zahlen (die wandern mit jedem CR — sie werden aus dem Repo abgeleitet).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, rmSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import type { Graph } from '@sigloch/graph-api-core';
import { KuzuAdapter } from './helpers/store.js';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { impactedTests, TestImpactResultSchema, TestSelectionSchema, CodeLanePlanSchema } from '../src/kernel/measure/test-selection.js';
import {
  buildContext,
  coverage,
  reichweite,
  pruefeTestauswahl,
  renderAudit,
  potential,
  selectForChange,
  planCodeLane,
  fileToNodes,
  modPaths,
  type AuditContext,
} from '../src/projections/test-selection-audit.js';
import { leseSnapshot } from '../src/kernel/harness-import.js';

const REPO_ROOT = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();

/**
 * Die Realisierungskette in ihrer vollen Länge — der Fall, den ein einzelner gerichteter
 * Fetch NICHT erreicht, weil er zweimal die Richtung wechselt:
 *   TEST-CODE -verify-> REQ-1 <-satisfy- FUNC-1 -allocate-> MOD-1
 * Dazu ein unbeteiligter Zweig, der nie mitkommen darf.
 */
const fixture = {
  elements: [
    { id: 'REQ-1', type: 'REQ', name: 'Req 1', description: 'die erfüllte Anforderung' },
    { id: 'MOD-1', type: 'MOD', name: 'Mod 1', description: 'das geänderte Modul' },
    { id: 'FUNC-1', type: 'FUNC', name: 'Func 1', description: 'in MOD-1 alloziert, erfüllt REQ-1' },
    {
      id: 'TEST-CODE',
      type: 'TEST',
      name: 'Test Code',
      description: 'verifiziert REQ-1',
      testRefs: [{ file: 'tests/alpha.test.ts', tool: 'vitest', level: 'unit' }],
    },
    { id: 'REQ-2', type: 'REQ', name: 'Req 2', description: 'unbeteiligt' },
    {
      id: 'TEST-OTHER',
      type: 'TEST',
      name: 'Test Other',
      description: 'verifiziert REQ-2',
      testRefs: [{ file: 'tests/beta.test.ts', tool: 'vitest', level: 'unit' }],
    },
  ],
  traces: [
    { source: 'FUNC-1', target: 'MOD-1', type: 'allocate' },
    { source: 'FUNC-1', target: 'REQ-1', type: 'satisfy' },
    { source: 'TEST-CODE', target: 'REQ-1', type: 'verify' },
    { source: 'TEST-OTHER', target: 'REQ-2', type: 'verify' },
  ],
};

const fixtureGraph = (): Graph => leseSnapshot(fixture).graph;

describe('impactedTests: die Kantensemantik der Auswahl', () => {
  it('erreicht vom geänderten MOD über allocate → satisfy → verify den TEST', () => {
    const result = impactedTests({ graph: fixtureGraph(), changeSet: ['MOD-1'] });

    expect(result.testIds).toEqual(['TEST-CODE']);
    expect(result.anchors).toContain('FUNC-1'); // MOD ← FUNC (allocate, eingehend)
    expect(result.anchors).toContain('REQ-1'); // FUNC → REQ (satisfy, ausgehend)
  });

  it('lässt den unbeteiligten Zweig draußen', () => {
    const result = impactedTests({ graph: fixtureGraph(), changeSet: ['MOD-1'] });

    expect(result.testIds).not.toContain('TEST-OTHER');
    expect(result.nodes.map((n) => n.uid)).not.toContain('REQ-2');
  });

  it('degeneriert bei einem REQ-ChangeSet auf dessen verify-Abhängige', () => {
    const result = impactedTests({ graph: fixtureGraph(), changeSet: ['REQ-1'] });

    expect(result.testIds).toEqual(['TEST-CODE']);
    // Kein Abstieg in die Realisierung: FUNC-1 zeigt AUF REQ-1, wird also nicht Anker.
    expect(result.anchors).not.toContain('FUNC-1');
  });

  it('gibt nur Kanten zurück, deren beide Enden im Ergebnis stehen', () => {
    const result = impactedTests({ graph: fixtureGraph(), changeSet: ['MOD-1'] });
    const kept = new Set(result.nodes.map((n) => n.uid));

    for (const edge of result.edges) {
      expect(kept.has(edge.sourceId)).toBe(true);
      expect(kept.has(edge.targetId)).toBe(true);
    }
  });
});

/**
 * Der Vertragspfad (CR-GC-521, Muster `TEST -verify-> SCHEMA`, contracts 5.1):
 *   FUNC-A -io-> FLOW-A -relation-> SCHEMA-A <-verify- TEST-CONTRACT-A
 *   FLOW-A -io-> FUNC-B -io-> FLOW-B -relation-> SCHEMA-B <-verify- TEST-CONTRACT-B
 * FUNC-A produziert FLOW-A; FUNC-B konsumiert ihn und produziert FLOW-B. Eine Änderung an
 * FUNC-A darf den Vertragstest von SCHEMA-A wählen — und NICHT über FLOW-A -io-> FUNC-B in
 * den Vertrag von FUNC-B weiterlaufen (sonst wäre jede Auswahl transitiv der ganze Graph).
 */
const contractFixture = {
  elements: [
    { id: 'FUNC-A', type: 'FUNC', name: 'Func A', description: 'produziert FLOW-A' },
    { id: 'FUNC-B', type: 'FUNC', name: 'Func B', description: 'konsumiert FLOW-A, produziert FLOW-B' },
    { id: 'FLOW-A', type: 'FLOW', name: 'Flow A', description: 'Übergabe A → B' },
    { id: 'FLOW-B', type: 'FLOW', name: 'Flow B', description: 'Ausgang von B' },
    { id: 'SCHEMA-A', type: 'SCHEMA', name: 'Schema A', description: 'Vertrag von FLOW-A' },
    { id: 'SCHEMA-B', type: 'SCHEMA', name: 'Schema B', description: 'Vertrag von FLOW-B' },
    {
      id: 'TEST-CONTRACT-A',
      type: 'TEST',
      name: 'Contract Test A',
      description: 'parst SCHEMA-A in allen Varianten',
      testRefs: [{ file: 'tests/schema-a.test.ts', tool: 'vitest', level: 'unit' }],
    },
    {
      id: 'TEST-CONTRACT-B',
      type: 'TEST',
      name: 'Contract Test B',
      description: 'parst SCHEMA-B in allen Varianten',
      testRefs: [{ file: 'tests/schema-b.test.ts', tool: 'vitest', level: 'unit' }],
    },
  ],
  traces: [
    { source: 'FUNC-A', target: 'FLOW-A', type: 'io' },
    { source: 'FLOW-A', target: 'FUNC-B', type: 'io' },
    { source: 'FUNC-B', target: 'FLOW-B', type: 'io' },
    { source: 'FLOW-A', target: 'SCHEMA-A', type: 'relation' },
    { source: 'FLOW-B', target: 'SCHEMA-B', type: 'relation' },
    { source: 'TEST-CONTRACT-A', target: 'SCHEMA-A', type: 'verify' },
    { source: 'TEST-CONTRACT-B', target: 'SCHEMA-B', type: 'verify' },
  ],
};

describe('impactedTests: der Vertragspfad FUNC → FLOW → SCHEMA → TEST (CR-GC-521)', () => {
  it('wählt für die geänderte Produzenten-FUNC den Vertragstest ihres FLOW-SCHEMAs', () => {
    const result = impactedTests({ graph: leseSnapshot(contractFixture).graph, changeSet: ['FUNC-A'] });

    expect(result.testIds).toEqual(['TEST-CONTRACT-A']);
    expect(result.anchors).toContain('FLOW-A'); // FUNC → FLOW (io, ausgehend)
    expect(result.anchors).toContain('SCHEMA-A'); // FLOW → SCHEMA (relation, ausgehend)
  });

  it('läuft NICHT über den FLOW in die Konsumenten-FUNC und deren Vertrag', () => {
    const result = impactedTests({ graph: leseSnapshot(contractFixture).graph, changeSet: ['FUNC-A'] });

    expect(result.testIds).not.toContain('TEST-CONTRACT-B');
    expect(result.anchors).not.toContain('FUNC-B');
    expect(result.nodes.map((n) => n.uid)).not.toContain('SCHEMA-B');
  });

  it('wählt für die Konsumenten-FUNC beide Verträge: den Eingang und den Ausgang', () => {
    const result = impactedTests({ graph: leseSnapshot(contractFixture).graph, changeSet: ['FUNC-B'] });

    expect([...result.testIds].sort()).toEqual(['TEST-CONTRACT-A', 'TEST-CONTRACT-B']);
    expect(result.anchors).not.toContain('FUNC-A'); // FLOW-A → FUNC-A wäre der Rückweg
  });

  it('ist deterministisch: gleiche Eingabe, gleiche Reihenfolge', () => {
    const a = impactedTests({ graph: leseSnapshot(contractFixture).graph, changeSet: ['FUNC-B'] });
    const b = impactedTests({ graph: leseSnapshot(contractFixture).graph, changeSet: ['FUNC-B'] });

    expect(a.testIds).toEqual(b.testIds);
    expect(a.anchors).toEqual(b.anchors);
  });
});

describe('Parität: Store-Pfad und Snapshot-Pfad sehen dasselbe', () => {
  let tmp: string;
  let harness: GraphCodeHarness;

  beforeAll(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-selection-parity-'));
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    harness = new GraphCodeHarness(
      { config: { repoRoot: tmp, scope: { workspaceId: 'test-ws', systemId: 'graphcode' }, consumerType: 'system', preCommitTimeout: 5000 }, storage, lockDir: tmp } // nie der Repo-Store: diese Datei faehrt in der Modell-Spur parallel (CR-GC-541)
    );
    await harness.initialize();
    await harness.importGraph(fixture);
    // CR-GC-1190: graph_tests nimmt nur eine vorhandene Datei in den Befehl — die gebundenen Dateien muessen existieren.
    mkdirSync(join(tmp, 'tests'), { recursive: true });
    for (const f of ['tests/alpha.test.ts', 'tests/beta.test.ts']) writeFileSync(join(tmp, f), '// vorhanden\n');
  });

  afterAll(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('harness.testImpact() liefert denselben Knotensatz wie impactedTests() über den geladenen Graphen', async () => {
    const viaStore = await harness.testImpact({ changeSet: ['MOD-1'], depth: 1 });
    const loaded = await harness.getStore().loadGraph(harness.getScope());
    const viaFunction = impactedTests({ graph: loaded, changeSet: ['MOD-1'], depth: 1 });

    const uids = (g: { nodes: Array<{ uid: string }> }): string[] => g.nodes.map((n) => n.uid).sort();
    expect(uids(viaStore)).toEqual(uids(viaFunction));
    expect(uids(viaStore)).toContain('TEST-CODE');
  });

  // ---------------------------------------------------------------------------
  // CR-GC-412 — die zwei Datenverträge der Auswahlkette (FLOW-impacted-tests,
  // FLOW-test-selection). Vorher überquerten beide Übergaben die Modulgrenze als
  // nacktes TS-Interface: eine formfremde Antwort wäre erst beim Agenten als leere
  // Auswahl aufgefallen, also als grüner Lauf ohne gelaufenen Test.
  // ---------------------------------------------------------------------------
  it('FLOW-impacted-tests: der Resolver-Output erfüllt SCHEMA-impacted-tests', async () => {
    const loaded = await harness.getStore().loadGraph(harness.getScope());
    const parsed = TestImpactResultSchema.parse(impactedTests({ graph: loaded, changeSet: ['MOD-1'], depth: 1 }));

    expect(parsed.testIds).toEqual(['TEST-CODE']);
    expect(parsed.anchors).toContain('REQ-1');
  });

  it('FLOW-impacted-tests: eine Auswahl ohne testIds passiert den Vertrag NICHT', () => {
    const withoutIds = { nodes: [], edges: [], anchors: [] };

    expect(TestImpactResultSchema.safeParse(withoutIds).success).toBe(false);
  });

  it('FLOW-test-selection: die graph_tests-Antwort erfüllt SCHEMA-test-selection', async () => {
    const registry = bindToolsToHarness({ harness });
    const answer = await registry['graph_tests'].handler({ changeSet: ['MOD-1'], depth: 1 });

    // Dass der Handler selbst parst, erzwingt RC-04 am Modell (SCHEMA-test-selection
    // ist an FLOW-test-selection gebunden); hier steht, dass die Form auch STIMMT.
    expect(TestSelectionSchema.safeParse(answer).success).toBe(true);
    expect((answer as { command: string }).command).toContain('tests/alpha.test.ts');
  });

  it('FLOW-test-selection: eine Antwort ohne coverage passiert den Vertrag NICHT', () => {
    const withoutCoverage = { command: 'vitest run', tests: [], unresolved: [] };

    expect(TestSelectionSchema.safeParse(withoutCoverage).success).toBe(false);
  });
});

describe('Audit über das echte Repo', () => {
  let ctx: AuditContext;

  beforeAll(() => {
    ctx = buildContext(REPO_ROOT);
  });

  it('zählt jede Quell- und Testdatei genau einmal, gebunden oder nicht', () => {
    const cov = coverage(ctx);

    expect(cov.sources.total).toBeGreaterThan(0);
    expect(cov.tests.total).toBeGreaterThan(0);
    expect(cov.sources.bound + cov.sources.unbound.length).toBe(cov.sources.total);
    expect(cov.tests.anchored + cov.tests.unanchored.length).toBe(cov.tests.total);
    // Diese Datei ist selbst ein Testobjekt des Repos — die Zählung muss sie kennen.
    expect(ctx.allTests).toContain('tests/test-selection.audit.test.ts');
  });

  it('zählt eine testRefs-Bindung nur an einem TEST-Knoten als Verankerung', () => {
    // Der reale Fund (CR-GC-385): `FUNC-upgrade` trug `testRefs` auf tests/upgrade.test.ts.
    // Das Audit las die Datei als verankert, während graph_test_ingest sie nicht auflösen
    // konnte — die Kennzahl behauptete Vollständigkeit, die das Gate nicht sah.
    const graph = leseSnapshot({
      elements: [
        { id: 'FUNC-x', type: 'FUNC', name: 'Func x', testRefs: [{ file: 'tests/alpha.test.ts', tool: 'vitest' }] },
        { id: 'TEST-x', type: 'TEST', name: 'Test x', testRefs: [{ file: 'tests/beta.test.ts', tool: 'vitest' }] },
      ],
      traces: [],
    }).graph;
    const cov = coverage({ ...ctx, graph, allTests: ['tests/alpha.test.ts', 'tests/beta.test.ts'], allSources: [] });

    expect(cov.tests.anchored).toBe(1);
    expect(cov.tests.unanchored).toEqual(['tests/alpha.test.ts']);
  });

  it('misst die Reichweite gegen tatsächlich importierende Tests, nie gegen sich selbst', () => {
    const r = reichweite(ctx);

    expect(r.hit).toBeGreaterThan(0);
    expect(r.hit).toBeLessThanOrEqual(r.coupled);
    expect(r.hit).toBeLessThanOrEqual(r.selected);
    expect(r.loaded).toBeLessThanOrEqual(r.selected);
    // Jede getroffene Datei existiert wirklich — ein Recall über Phantompfade wäre wertlos.
    for (const row of r.rows) expect(existsSync(join(REPO_ROOT, row.file))).toBe(true);
  });

  it('reichweite: zählt gekoppelte und ladende Tests getrennt (CR-GC-1129)', () => {
    const base = {
      ...ctx, graph: fixtureGraph(), byFile: { 'src/a.ts': ['FUNC-1'] }, mods: [], allSources: ['src/a.ts'],
      importsByTest: { 'tests/alpha.test.ts': ['src/a.ts'], 'tests/fremd.test.ts': ['src/a.ts'] },
    };
    // FUNC-1 → REQ-1 ← TEST-CODE: der Graph wählt tests/alpha.test.ts; ob der Lauf src/a.ts lädt, sagt allein die Messung.
    const laedt = reichweite({ ...base, loadedByTest: { 'tests/alpha.test.ts': ['src/a.ts'] } });
    expect(laedt).toMatchObject({ selected: 1, coupled: 2, hit: 1, ratio: 0.5, loaded: 1, loadedRatio: 1 });
    const laedtNicht = reichweite({ ...base, loadedByTest: { 'tests/alpha.test.ts': ['src/b.ts'] } });
    expect(laedtNicht).toMatchObject({ selected: 1, loaded: 0, loadedRatio: 0 });
    // Ein Test ohne Messung zählt als gewählt, nicht als ladend: kein stilles Aufrunden.
    expect(reichweite({ ...base, loadedByTest: {} })).toMatchObject({ selected: 1, loaded: 0 });
    // Ohne Quelldatei gibt es nichts zu verfehlen: beide Verhältnisse sind 1.
    expect(reichweite({ ...base, allSources: [] })).toMatchObject({ selected: 0, ratio: 1, loadedRatio: 1 });
  });

  it('pruefeTestauswahl: ein Bericht für Text und Zahlen, das Potenzial nur auf Anfrage', () => {
    const ohne = pruefeTestauswahl({ repoRoot: REPO_ROOT, commits: null });
    expect(ohne.potential).toBeNull();
    expect(ohne.coverage).toEqual(coverage(ctx));
    expect(ohne.reichweite).toEqual(reichweite(ctx));
    expect(renderAudit(ohne)).toContain(`${ohne.reichweite.hit}/${ohne.reichweite.coupled} direkt gekoppelte Tests`);
    expect(renderAudit(ohne)).not.toContain('M8 Potenzial');

    const mit = pruefeTestauswahl({ repoRoot: REPO_ROOT, commits: 1 });
    expect(mit.potential?.commits).toBe(1);
    expect(renderAudit(mit)).toContain('M8 Potenzial');
  });

  it('eine nicht auflösbare Quelldatei erzwingt den VOLLLAUF, nie die leere Auswahl', () => {
    const result = selectForChange(['src/__gibt-es-nicht__.ts'], ctx);

    expect(result.complete).toBe(false);
    expect(result.reason).toMatch(/^full run/);
    expect(result.files).toEqual([...ctx.allTests].sort()); // alles, nicht nichts
    expect(result.files.length).toBeGreaterThan(0);
  });

  it('eine Abhängigkeits- oder Build-Änderung erzwingt den Volllauf', () => {
    for (const trigger of ['package.json', 'package-lock.json', 'tsconfig.json', 'vitest.config.ts']) {
      const result = selectForChange([trigger], ctx);
      expect(result.complete, trigger).toBe(false);
      expect(result.files.length, trigger).toBe(ctx.allTests.length);
    }
  });

  it('eine geänderte Testdatei wählt sich selbst, ohne den Rest mitzuziehen', () => {
    const target = 'tests/test-selection.audit.test.ts';
    const result = selectForChange([target], ctx);

    expect(result.complete).toBe(true);
    expect(result.files).toContain(target);
    expect(result.files.length).toBeLessThan(ctx.allTests.length);
  });

  it('der Graph-Anteil ist immer eine Teilmenge der Gesamtauswahl (A/B-Voraussetzung)', () => {
    const bound = coverage(ctx).sources;
    const someBoundFile = ctx.allSources.find((f) => !bound.unbound.includes(f));
    expect(someBoundFile).toBeDefined();

    const result = selectForChange([someBoundFile!], ctx);
    for (const file of result.graphOnly) expect(result.files).toContain(file);
  });

  it('über die letzte Commit-Historie gilt: unvollständig ⇒ Volllauf', () => {
    const pot = potential(REPO_ROOT, ctx, 20);

    expect(pot.commits).toBeGreaterThan(0);
    expect(pot.full).toBe(pot.commits * ctx.allTests.length);
    for (const commit of pot.perCommit) {
      if (!commit.complete) expect(commit.selected, commit.sha).toBe(ctx.allTests.length);
    }
    // Die Decke darf nie schlechter sein als der Lauf mit Fallback.
    expect(pot.ceiling).toBeLessThanOrEqual(pot.selected);
  });
});

/**
 * Die dritte Spur (CR-GC-541) — `npm run verify:code`.
 *
 * Gemessener Anlass: `graph_tests` nannte am Zug 2026-09-16 fuer alle vier Changesets
 * bitgenau die Dateien, die im jeweiligen CR von Hand als Testmenge standen; gefahren
 * wurde trotzdem achtmal die volle Suite. Was hier steht, ist der Handschnitt aus
 * CR-GC-536 — er ist der Massstab, gegen den die Ableitung gemessen wird.
 *
 * Und die Honigfalle: eine abgeleitete Menge ist nur so gut wie ihre Bindung. Drei
 * Faelle sichern, dass „nicht geprueft" nie wie „in Ordnung" aussieht.
 */
describe('CODE-Spur: die Auswahl, ihre Reichweite und ihr Fallback (CR-GC-541)', () => {
  let ctx: AuditContext;

  beforeAll(() => {
    ctx = buildContext(REPO_ROOT);
  });

  // CR-GC-631/649/825: die Datei heisst jetzt `src/kernel/format-e-commands.ts` — der Handschnitt
  // aus CR-GC-536 ist derselbe geblieben, gemessen: dieselben vier Dateien.
  // CR-GC-719: plus der Vertragstest von SCHEMA-format-e (TEST-mutate-input-formate) — der
  // Uebersetzer parst genau diesen Vertrag, also gehoert sein Test in die Auswahl.
  // CR-GC-768: plus der Vertragstest von SCHEMA-mutate-command — das Modell fuehrt jetzt den Fluss
  // decode → mutate (FLOW-mutate-cmd-decode), der Uebersetzer erzeugt genau diesen Vertrag.
  // CR-GC-1000: plus der erzeugte Vertragstest SCHEMA-mutate-command (TEST-vertrag-mutate-command) — das SCHEMA
  // hat jetzt einen erzeugten Test mit verify; er prueft genau den Vertrag, den der Uebersetzer erzeugt.
  // CR-GC-1007: plus der erzeugte Vertragstest SCHEMA-format-e (TEST-vertrag-format-e) — der Uebersetzer
  // parst `FormatEInputSchema`, also gehoert der Test dieses Vertrags in die Auswahl.
  // CR-GC-1067: plus tests/mcp.mutate-klammer-zeilenende.test.ts — jetzt an TEST-roundtrip gebunden; es
  // prueft, dass eine Beschreibung mit eckiger Klammer durch den Uebersetzer unveraendert zurueckkommt.
  // CR-GC-1242: der Uebersetzer nennt eigene Vertraege (SCHEMA-decode-anfrage, SCHEMA-decode-antwort); ihre
  // Vertragstests stehen an der Stelle der Tests von SCHEMA-format-e und SCHEMA-mutate-command.
  it('src/kernel/format-e-commands.ts waehlt aus dem Graphen genau den Handschnitt aus CR-GC-536', () => {
    const result = selectForChange(['src/kernel/format-e-commands.ts'], ctx);

    expect(result.graphOnly).toEqual([
      'tests/codec.roundtrip.test.ts',
      'tests/codec.validation.test.ts',
      'tests/mcp.mutate-input.test.ts',
      'tests/mcp.mutate-klammer-zeilenende.test.ts',
      'tests/mutate.edge-only-batch.test.ts',
      'tests/mutate.formate-name.test.ts',
      'tests/mutate.schema-guard.test.ts',
      'tests/vertrag/SCHEMA-decode-anfrage.vertrag.test.ts',
      'tests/vertrag/SCHEMA-decode-antwort.vertrag.test.ts',
    ]);
    expect(result.complete).toBe(true);
    expect(result.files.length).toBeLessThan(ctx.allTests.length);
  });

  it('nennt die Bindungsquote des ChangeSets, nicht nur das Urteil', () => {
    const result = selectForChange(['src/kernel/format-e-commands.ts', 'src/__gibt-es-nicht__.ts'], ctx);

    expect(result.binding).toEqual({ sources: 2, bound: 1 });
    expect(result.complete).toBe(false); // eine ungebundene Datei genuegt fuer den Volllauf
  });

  it('nennt betroffene TESTs ohne testRefs, statt sie stillschweigend fallenzulassen', () => {
    // Ein TEST-Knoten ohne Laufadresse ist betroffen, kann aber nicht gefahren werden.
    // Faellt er still heraus, ist die Spur gruen, WEIL sie weniger gesehen hat.
    const graph = leseSnapshot({
      elements: [
        { id: 'MOD-x', type: 'MOD', name: 'Mod x', description: 'gebunden an die Datei', path: 'src/x' },
        { id: 'FUNC-x', type: 'FUNC', name: 'Func x', description: 'erfuellt REQ-x' },
        { id: 'REQ-x', type: 'REQ', name: 'Req x', description: 'die Anforderung' },
        { id: 'TEST-REAL', type: 'TEST', name: 'Test real', description: 'laeuft', testRefs: [{ file: 'tests/alpha.test.ts', tool: 'vitest', level: 'unit' }] },
        { id: 'TEST-KONZEPT', type: 'TEST', name: 'Test konzeptionell', description: 'keine Laufadresse' },
      ],
      traces: [
        { source: 'FUNC-x', target: 'MOD-x', type: 'allocate' },
        { source: 'FUNC-x', target: 'REQ-x', type: 'satisfy' },
        { source: 'TEST-REAL', target: 'REQ-x', type: 'verify' },
        { source: 'TEST-KONZEPT', target: 'REQ-x', type: 'verify' },
      ],
    }).graph;
    const local: AuditContext = {
      ...ctx,
      graph,
      byFile: fileToNodes(graph),
      mods: modPaths(graph),
      importsByTest: {},
      loadedByTest: { 'tests/alpha.test.ts': [], 'tests/beta.test.ts': [] },
      allTests: ['tests/alpha.test.ts', 'tests/beta.test.ts'],
      dateiVorhanden: () => true, // CR-GC-1190: beide Dateien der Fixture gelten als vorhanden
    };
    const result = selectForChange(['src/x/thing.ts'], local);

    expect(result.unresolvedTests).toEqual(['TEST-KONZEPT']);
    expect(result.files).toEqual(['tests/alpha.test.ts']);
    expect(planCodeLane({ changedFiles: ['src/x/thing.ts'], ctx: local }).lines.join('\n')).toContain('TEST-KONZEPT');
  });

  it('eine Auswahl, die LEER bliebe, faellt auf die volle Spur — nie auf passWithNoTests', () => {
    // Gebunden, aber ohne einen einzigen verifizierenden TEST: auflösbar und trotzdem
    // nichts zu fahren. `vitest run` ohne Dateien waere die ganze Suite, mit
    // --passWithNoTests ein gruener Lauf ohne Test. Beides ist keine Auswahl.
    const graph = leseSnapshot({
      elements: [{ id: 'MOD-y', type: 'MOD', name: 'Mod y', description: 'ohne Abnahme', path: 'src/y' }],
      traces: [],
    }).graph;
    const local: AuditContext = {
      ...ctx,
      graph,
      byFile: fileToNodes(graph),
      mods: modPaths(graph),
      importsByTest: {},
      loadedByTest: { 'tests/alpha.test.ts': [], 'tests/beta.test.ts': [] },
      allTests: ['tests/alpha.test.ts', 'tests/beta.test.ts'],
    };
    const result = selectForChange(['src/y/thing.ts'], local);

    expect(result.complete).toBe(false);
    expect(result.files).toEqual(['tests/alpha.test.ts', 'tests/beta.test.ts']);
  });

  it('eine geaenderte oder geloeschte Testdatei faellt bei fehlender Messung auf die volle Spur, Doku allein nicht (CR-GC-1275)', () => {
    // CR-GC-1263 T08: die Messung brach am roten Test ab, sein Eintrag fehlte; im Diff lag nur die
    // geloeschte Testdatei, keine Quelldatei. Die Auswahl liess den roten Test still weg.
    const allTests = ['tests/alpha.test.ts', 'tests/rot.test.ts'];
    const local: AuditContext = { ...ctx, allTests, loadedByTest: { 'tests/alpha.test.ts': [] }, listingChange: () => false };

    for (const changed of ['tests/geloescht.test.ts', 'tests/alpha.test.ts']) {
      const plan = planCodeLane({ changedFiles: [changed], ctx: local });
      expect(plan.lane, changed).toBe('VOLL');
      expect(plan.files, changed).toEqual(allTests);
      expect(plan.reason, changed).toBe('full run: 1 Testdatei(en) ungemessen (npm run verify:model:messen)');
    }
    expect(planCodeLane({ changedFiles: ['docs/cr/open/x.md', 'README.md'], ctx: local }).lane).toBe('KEINE');
    // Die ungemessene Datei laeuft selbst mit: dann fehlt nichts, kein Volllauf.
    expect(planCodeLane({ changedFiles: ['tests/rot.test.ts'], ctx: local })).toMatchObject({ lane: 'CODE', files: ['tests/rot.test.ts'] });
  });

  it('Code und Modell im selben Diff: die CODE-Spur nimmt den Modell-Testsatz dazu (CR-GC-720)', () => {
    // CR-GC-719: Quelle + docs/graph im Diff, CODE waehlte 4 Dateien — drei Tests des Modell-Satzes
    // wurden im Volllauf rot und lagen ausserhalb der Auswahl (Schlupf).
    const modelTests = ['tests/verify-model.completeness.test.ts', 'tests/mcp.tests-operational.test.ts'];
    const mit = planCodeLane({ changedFiles: ['src/kernel/format-e-commands.ts', 'docs/graph/graphcode.graph.json'], ctx, modelTests });
    expect(mit.lane).toBe('CODE');
    for (const t of modelTests) expect(mit.files).toContain(t);
    expect(mit.lines.join('\n')).toMatch(/Modell-Satz/);
    const ohne = planCodeLane({ changedFiles: ['src/kernel/format-e-commands.ts'], ctx, modelTests });
    expect(ohne.files).not.toContain('tests/verify-model.completeness.test.ts');
  });

  it('der Plan sagt die Spur, den Befehl und die Reichweite an — und nie einen Befehl ohne Dateien', () => {
    const code = planCodeLane({ changedFiles: ['src/kernel/format-e-commands.ts'], ctx });
    expect(code.lane).toBe('CODE');
    expect(code.command).toMatch(/^npx vitest run tests\//);
    expect(code.command).toContain('tests/codec.roundtrip.test.ts');
    expect(code.lines.join('\n')).toMatch(/Bindung: 1\/1 Quelldatei/);

    const voll = planCodeLane({ changedFiles: ['src/__gibt-es-nicht__.ts'], ctx });
    expect(voll.lane).toBe('VOLL');
    expect(voll.files.length).toBe(ctx.allTests.length);
    expect(voll.lines.join('\n')).toContain('src/__gibt-es-nicht__.ts');

    // Reine Modell-/Doku-Aenderung: keine Quelldatei, also kein Befehl. Ein `vitest run`
    // ohne Dateiargumente waere hier die volle Suite — das Gegenteil einer Auswahl.
    const keine = planCodeLane({ changedFiles: ['docs/graph/graphcode.graph.json'], ctx });
    expect(keine.lane).toBe('KEINE');
    expect(keine.command).toBeNull();
    expect(keine.lines.join('\n')).toContain('verify:model');
  });

  it('FLOW-code-lane-plan: der Plan erfuellt SCHEMA-code-lane-plan an seiner Modulgrenze', () => {
    // Der Runner und der pre-commit-Hook lesen diesen Plan aus `dist/` — ohne Typpruefung.
    // Eine formfremde Antwort faellt dort erst als leerer oder falscher Lauf auf.
    expect(CodeLanePlanSchema.safeParse(planCodeLane({ changedFiles: ['src/kernel/format-e-commands.ts'], ctx })).success).toBe(true);

    // Eine Spur OHNE die Reichweitenangabe passiert den Vertrag NICHT: `binding` und
    // `unresolvedTests` sind Teil der Antwort, nicht Beiwerk der Ausgabe.
    const ohneReichweite = { lane: 'CODE', files: ['tests/alpha.test.ts'], command: 'npx vitest run tests/alpha.test.ts', reason: 'selective', lines: [] };
    expect(CodeLanePlanSchema.safeParse(ohneReichweite).success).toBe(false);
  });
});
