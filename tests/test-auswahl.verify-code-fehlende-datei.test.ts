/**
 * TEST-verify-code-fehlende-datei (CR-GC-1190) — die Code-Spur (verify:code) nennt einen TEST mit
 * gebundener, aber fehlender Testdatei unter `unresolvedTests`, mit dem Pfad in der Meldung, und
 * nimmt die Datei nie in den vitest-Befehl.
 *
 * Fehlermodus: testFilesOf nahm jede gebundene Datei; vitest laesst eine fehlende still weg.
 * Gegenfall: ohne fehlende Bindung bleibt `unresolvedTests` leer.
 *
 * Ein Modell-Ausschnitt, keine Mocks.
 */
import { describe, it, expect } from 'vitest';
import {
  planCodeLane,
  selectForChange,
  fileToNodes,
  modPaths,
  type AuditContext,
} from '../src/projections/test-selection-audit.js';
import { leseSnapshot } from '../src/kernel/harness-import.js';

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

describe('TEST-verify-code-fehlende-datei: verify:code', () => {
  const vorhanden = new Set([DA]);
  const ctx = (): AuditContext =>
    ({
      graph: leseSnapshot(fixture).graph,
      byFile: fileToNodes(leseSnapshot(fixture).graph),
      mods: modPaths(leseSnapshot(fixture).graph),
      importsByTest: new Map(),
      loadedByTest: new Map([[DA, new Set<string>()]]),
      listingChange: () => false,
      allSources: ['src/x/thing.ts'],
      allTests: [DA],
      dateiVorhanden: (f: string) => vorhanden.has(f),
    }) as AuditContext;

  it('nennt den TEST mit der fehlenden Datei und ihrem Pfad, und faehrt sie nicht', () => {
    const sel = selectForChange(['src/x/thing.ts'], ctx());
    const plan = planCodeLane(['src/x/thing.ts'], ctx());

    expect(sel.unresolvedTests).toEqual(['TEST-fehlt']);
    expect(sel.files).toEqual([DA]);
    expect(plan.command).toBe(`npx vitest run ${DA}`);
    const zeile = plan.lines.find((l) => l.includes('TEST-fehlt'));
    expect(zeile).toContain(FEHLT);
  });

  it('Gegenfall: ohne fehlende Bindung bleibt unresolvedTests leer', () => {
    const ohne = leseSnapshot({
      elements: fixture.elements.filter((e) => e.id !== 'TEST-fehlt'),
      traces: fixture.traces.filter((t) => t.source !== 'TEST-fehlt'),
    }).graph;
    const c = { ...ctx(), graph: ohne, byFile: fileToNodes(ohne), mods: modPaths(ohne) };
    const sel = selectForChange(['src/x/thing.ts'], c);

    expect(sel.unresolvedTests).toEqual([]);
    expect(sel.files).toEqual([DA]);
  });
});
