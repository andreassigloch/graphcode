/**
 * TEST-testref-materialize (CR-GC-1190, loest CR-GC-205 Item 4 ab) — graph_export legt KEINE Datei an.
 *
 * Bis CR-GC-1190 scaffoldete der Export fuer jeden gebundenen testRef mit fehlender Datei einen
 * `it.todo`-Platzhalter. Der verdeckte die fehlende Datei: Bindung auf nie geschriebene Datei,
 * Suite gruen, ein von Hand gesetztes `passed` blieb stehen (immo-infra, CR-INF-384). Jetzt gilt:
 *
 * (a) eine Bindung auf eine fehlende Datei laesst die Datei fehlen und die Antwort traegt kein
 * `stubs`; (b) eine vorhandene Testdatei bleibt unberuehrt, das Altattribut `concept` aendert
 * nichts; (c) graph_tests nennt die fehlende Datei unter `unresolved` und nimmt sie nicht in den
 * Befehl, die vorhandene laeuft; (d) ein Export im Entwurf schreibt nichts und beginnt die
 * Realisierung nicht (CR-SM-392); mit der ersten Bindung melden die uebrigen, die Datei bleibt
 * trotzdem fehlen.
 *
 * Real disk Kuzu (tmp dir, never :memory:). repoRoot is the tmp dir. No mocks.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';
import { isDue } from '@sigloch/contracts/se';
import { toOntologyGraph } from '../src/kernel/conformance.js';

function makeConfig(repoRoot: string): HarnessConfig {
  return { repoRoot, scope: { workspaceId: 'test-ws', systemId: 'graphcode' }, consumerType: 'system', preCommitTimeout: 5000 };
}

describe('TEST-testref-materialize: graph_export legt fuer eine Bindung auf eine fehlende Datei nichts an (CR-GC-1190)', () => {
  let tmp: string;
  let harness: GraphCodeHarness;
  let registry: ReturnType<typeof bindToolsToHarness>;

  const BOUND_MISSING = 'tests/_generated-bound.test.ts'; // file does NOT exist → materialize
  const BOUND_EXISTING = 'tests/_already-real.test.ts'; // file exists → never overwrite
  const BOUND_ALT = 'tests/_generated-alt.test.ts'; // Alt-Graph: bound AND still carrying `concept: true`
  const SENTINEL = '// REAL TEST — must not be overwritten\n';

  const fixture = {
    elements: [
      { id: 'REQ-bound', type: 'REQ', name: 'Req bound', description: 'verified by an unimplemented TEST' },
      {
        id: 'TEST-bound', type: 'TEST', name: 'Bound Test', description: 'bound but not yet implemented',
        testRefs: [{ file: BOUND_MISSING, case: 'does the bound thing', tool: 'vitest', level: 'unit' }],
      },
      { id: 'REQ-existing', type: 'REQ', name: 'Req existing', description: 'verified by a real TEST' },
      {
        id: 'TEST-existing', type: 'TEST', name: 'Existing Test', description: 'already implemented',
        testRefs: [{ file: BOUND_EXISTING, tool: 'vitest', level: 'unit' }],
      },
      { id: 'REQ-unbound', type: 'REQ', name: 'Req unbound', description: 'verified by a TEST without testRefs' },
      // Alt-Graph: `concept: true` ohne Bindung — frueher die Ausnahme, jetzt schlicht ungebunden.
      { id: 'TEST-unbound', type: 'TEST', name: 'Unbound Test', description: 'no run artifact yet', concept: true },
      { id: 'REQ-alt', type: 'REQ', name: 'Req alt', description: 'verified by a bound TEST of an old graph' },
      // Alt-Graph: `concept: true` MIT Bindung — frueher uebersprungen, jetzt materialisiert wie jede Bindung.
      {
        id: 'TEST-alt', type: 'TEST', name: 'Alt Test', description: 'bound, attribute left over', concept: true,
        testRefs: [{ file: BOUND_ALT, tool: 'vitest', level: 'unit' }],
      },
    ],
    traces: [
      { source: 'TEST-bound', target: 'REQ-bound', type: 'verify' },
      { source: 'TEST-existing', target: 'REQ-existing', type: 'verify' },
      { source: 'TEST-unbound', target: 'REQ-unbound', type: 'verify' },
      { source: 'TEST-alt', target: 'REQ-alt', type: 'verify' },
    ],
  };

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-materialize-'));
    // A pre-existing real test file the export must NOT clobber.
    mkdirSync(join(tmp, 'tests'), { recursive: true });
    writeFileSync(join(tmp, BOUND_EXISTING), SENTINEL);
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    harness = new GraphCodeHarness({ config: makeConfig(tmp), storage });
    await harness.initialize();
    await harness.importGraph(fixture);
    registry = bindToolsToHarness({ harness });
  });

  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('(a) legt fuer die fehlende testRef-Datei nichts an, und die Antwort traegt kein `stubs`', async () => {
    const res = await registry['graph_export'].handler({ force: false });

    expect(res).not.toHaveProperty('stubs');
    expect(existsSync(join(tmp, BOUND_MISSING))).toBe(false);
    expect(existsSync(join(tmp, BOUND_ALT))).toBe(false);
    // Die Bindung bleibt stehen: der Export aendert das Modell nicht.
    const node = harness.getGraph().nodes.find((n) => n.uid === 'TEST-bound')!;
    expect(node.attributes.testRefs).toEqual([{ file: BOUND_MISSING, case: 'does the bound thing', tool: 'vitest', level: 'unit' }]);
  });

  it('(b) laesst eine vorhandene Testdatei unberuehrt; das Altattribut `concept` entscheidet nichts', async () => {
    await registry['graph_export'].handler({ force: false });

    expect(readFileSync(join(tmp, BOUND_EXISTING), 'utf8')).toBe(SENTINEL);
    // Gebunden mit und ungebunden mit `concept: true`: beide ohne Datei; R-19 meldet den ungebundenen
    // (die Realisierung hat begonnen: es gibt Bindungen).
    expect(existsSync(join(tmp, 'tests', '_generated-alt.test.ts'))).toBe(false);
    const r19 = harness.evaluateRules().filter((v) => v.ruleId === 'R-19').map((v) => v.elementId);
    expect(r19).toEqual(['TEST-unbound']);
  });

  it('(c) graph_tests nennt die fehlende Datei unter unresolved und faehrt nur die vorhandene', async () => {
    await registry['graph_export'].handler({ force: false });
    const fehlt = await registry['graph_tests'].handler({ changeSet: ['REQ-bound'], depth: 1 });

    expect(fehlt.coverage.files).toEqual([]);
    expect(fehlt.command).not.toContain(BOUND_MISSING);
    expect(fehlt.unresolved.map((u: { id: string; reason: string }) => [u.id, u.reason.includes(BOUND_MISSING)])).toEqual([['TEST-bound', true]]);

    // Gegenfall: die vorhandene Datei laeuft, ohne Befund.
    const da = await registry['graph_tests'].handler({ changeSet: ['REQ-existing'], depth: 1 });
    expect(da.command).toBe(`vitest run ${BOUND_EXISTING}`);
    expect(da.unresolved).toEqual([]);
  });
});

/**
 * Die Klippe, die es NICHT gibt (CR-GC-744): seit contracts CR-SM-392 schweigen R-19/R-26, bis die
 * Realisierung begonnen hat — und jede `realRef`/`testRefs`-Bindung beginnt sie. Ein Export, der im
 * Entwurf Stubs schriebe UND dafuer Bindungen setzte, beendete den warnungsfreien Zustand von selbst.
 * Er tut beides nicht: materialisiert wird die DATEI einer vorhandenen Bindung, nie die Bindung.
 */
describe('TEST-testref-materialize (d): ein Export im Entwurf beginnt die Realisierung nicht', () => {
  let tmp: string;
  let harness: GraphCodeHarness;

  const entwurf = {
    elements: [
      { id: 'SYS-e', type: 'SYS', name: 'Entwurf', description: 'Ein System im Entwurf.' },
      { id: 'REQ-e', type: 'REQ', name: 'Req e', description: 'Das System muss etwas tun.' },
      { id: 'TEST-e', type: 'TEST', name: 'Test e', description: 'noch an keine Datei gebunden' },
      { id: 'SCHEMA-e', type: 'SCHEMA', name: 'Schema e', description: 'noch an keinen Export gebunden' },
    ],
    traces: [
      { source: 'SYS-e', target: 'REQ-e', type: 'compose' },
      { source: 'TEST-e', target: 'REQ-e', type: 'verify' },
    ],
  };
  const gebunden = () =>
    harness.getGraph().nodes.filter((n) => n.attributes?.testRefs !== undefined || n.attributes?.realRef !== undefined).map((n) => n.uid);
  // contracts CR-SM-437: R-26 ist Spezifikation (Stufe 8) und meldet schon im Entwurf — die Bindungsregeln des Baus
  // sind die der Stufe 11.
  const bindungsBefunde = () => harness.evaluateRules().filter((v) => ['R-19', 'R-20'].includes(v.ruleId));
  const schemaBefunde = () => harness.evaluateRules().filter((v) => v.ruleId === 'R-26').map((v) => v.elementId);

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-materialize-entwurf-'));
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    harness = new GraphCodeHarness({ config: makeConfig(tmp), storage });
    await harness.initialize();
    await harness.importGraph(entwurf);
  });

  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  // CR-GC-748: „der Bau ist eroeffnet" ist die Faelligkeit einer Regel der Stufe 11 (contracts `isDue`,
  // CR-SM-395) — ein offener Auftrag oder eine Bindung. Vorher: `realizationBegun` (CR-SM-392).
  const bauEroeffnet = (): boolean => isDue({ stage: 11, domain: [] }, toOntologyGraph(harness.getGraph()));

  it('schreibt keine Datei, setzt keine Bindung, und die Bindungsregeln bleiben still', async () => {
    expect(bauEroeffnet()).toBe(false);
    expect(bindungsBefunde()).toEqual([]);
    expect(schemaBefunde()).toEqual(['SCHEMA-e']);

    const res = await bindToolsToHarness({ harness })['graph_export'].handler({ force: false });

    expect(res).not.toHaveProperty('stubs');
    expect(existsSync(join(tmp, 'tests'))).toBe(false);
    expect(existsSync(join(tmp, 'src'))).toBe(false);
    expect(gebunden()).toEqual([]);
    expect(bauEroeffnet()).toBe(false);
    expect(bindungsBefunde()).toEqual([]);
    expect(schemaBefunde()).toEqual(['SCHEMA-e']);
  });

  it('Positivkontrolle: mit der ersten Bindung melden die uebrigen, der Export schreibt die Datei nicht', async () => {
    // CR-GC-1194: das Gate nimmt nur eine vorhandene Datei neu an; der Export darf sie nicht anfassen.
    mkdirSync(join(tmp, 'tests'), { recursive: true });
    writeFileSync(join(tmp, 'tests', 'e.test.ts'), '// von Hand\n');
    await harness.mutate({ commands: [
      { op: 'update-node', node: { uid: 'TEST-e', type: 'TEST', attributes: { testRefs: [{ file: 'tests/e.test.ts', tool: 'vitest' }] } } },
    ] });
    expect(bauEroeffnet()).toBe(true);
    expect(schemaBefunde()).toEqual(['SCHEMA-e']);

    const res = await bindToolsToHarness({ harness })['graph_export'].handler({ force: false });
    expect(res).not.toHaveProperty('stubs');
    expect(readFileSync(join(tmp, 'tests', 'e.test.ts'), 'utf8')).toBe('// von Hand\n');
    expect(gebunden()).toEqual(['TEST-e']);
  });
});
