/**
 * TEST-graph-tests-fehlende-datei (CR-GC-1190) — graph_tests nennt eine gebundene, aber fehlende
 * Testdatei unter `unresolved` mit Pfad und nimmt sie nie in den vitest-Befehl.
 *
 * Fehlermodus: graph_tests nahm jede gebundene Datei in den Befehl. vitest laesst eine fehlende Datei
 * still weg, der Lauf war gruen, weil er weniger gesehen hatte. Verdikt je TEST, Meldung mit Pfad;
 * Gegenfall: eine vorhandene Datei und eine Testbeschreibung von Hand loesen nichts aus.
 *
 * Real disk Kuzu (tmp dir). Keine Mocks.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import type { HarnessConfig } from '@sigloch/contracts/harness';
import { KuzuAdapter } from './helpers/store.js';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';

const FEHLT = 'tests/nie-geschrieben.test.ts';
const DA = 'tests/vorhanden.test.ts';
const HAND = 'tests/vertrag/hand.vertrag.md';

const fixture = {
  elements: [
    { id: 'MOD-x', type: 'MOD', name: 'Mod x', description: 'das geaenderte Modul', path: 'src/x' },
    { id: 'FUNC-x', type: 'FUNC', name: 'Func x', description: 'erfuellt REQ-x' },
    { id: 'REQ-x', type: 'REQ', name: 'Req x', description: 'die Anforderung' },
    { id: 'TEST-fehlt', type: 'TEST', name: 'Test fehlt', description: 'Datei nie geschrieben', testRefs: [{ file: FEHLT, tool: 'vitest', level: 'unit' }] },
    { id: 'TEST-da', type: 'TEST', name: 'Test da', description: 'Datei vorhanden', testRefs: [{ file: DA, tool: 'vitest', level: 'unit' }] },
    { id: 'TEST-hand', type: 'TEST', name: 'Test hand', description: 'Beschreibung von Hand', testRefs: [{ file: HAND, tool: 'manuell' }] },
  ],
  traces: [
    { source: 'FUNC-x', target: 'MOD-x', type: 'allocate' },
    { source: 'FUNC-x', target: 'REQ-x', type: 'satisfy' },
    { source: 'TEST-fehlt', target: 'REQ-x', type: 'verify' },
    { source: 'TEST-da', target: 'REQ-x', type: 'verify' },
    { source: 'TEST-hand', target: 'REQ-x', type: 'verify' },
  ],
};

describe('TEST-graph-tests-fehlende-datei: graph_tests', () => {
  let tmp: string;
  let harness: GraphCodeHarness;
  const config = (repoRoot: string): HarnessConfig => ({ repoRoot, scope: { workspaceId: 'test-ws', systemId: 'graphcode' }, consumerType: 'system', preCommitTimeout: 5000 });

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-fehlende-datei-'));
    mkdirSync(join(tmp, 'tests'), { recursive: true });
    writeFileSync(join(tmp, DA), '// echt\n');
    harness = new GraphCodeHarness({ config: config(tmp), storage: new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') }) });
    await harness.initialize();
    await harness.importGraph(fixture);
  });
  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('nennt die fehlende Datei in unresolved mit Pfad und nimmt sie nicht in den Befehl', async () => {
    const sel = await bindToolsToHarness({ harness })['graph_tests'].handler({ changeSet: ['REQ-x'], depth: 1 });

    const fehlt = sel.unresolved.filter((u: { id: string }) => u.id === 'TEST-fehlt');
    expect(fehlt).toHaveLength(1);
    expect(fehlt[0].reason).toContain(FEHLT);
    expect(sel.command).not.toContain(FEHLT);
    expect(sel.coverage.files).not.toContain(FEHLT);
    // Die vorhandene Datei laeuft weiter.
    expect(sel.command).toBe(`vitest run ${DA}`);
  });

  it('Gegenfall: eine vorhandene Datei und eine Testbeschreibung von Hand loesen nichts aus', async () => {
    const sel = await bindToolsToHarness({ harness })['graph_tests'].handler({ changeSet: ['REQ-x'], depth: 1 });

    expect(sel.unresolved.map((u: { id: string }) => u.id)).not.toContain('TEST-da');
    expect(sel.unresolved.map((u: { id: string }) => u.id)).not.toContain('TEST-hand');
    expect(sel.manuell.map((m: { id: string }) => m.id)).toEqual(['TEST-hand']);
  });
});
