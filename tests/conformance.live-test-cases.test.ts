/**
 * TEST-lieferant-live-test-cases (CR-GC-1194) — der Lieferant der Code-Fakten nennt je Testdatei
 * die LEBENDEN Faelle (FileFacts.liveTestCases): `it`/`test`, nicht `.skip`/`.todo`/`xit`/`describe.skip`.
 * Daraus entscheidet RC-15, ob ein `passed` wahr sein kann; graph_test_ingest liest dieselbe Funktion.
 *
 * Echte Dateien im mkdtemp — keine Mocks.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { Graph } from '@sigloch/graph-api-core';
import { conformanceEvaluation, extractCodeFacts, liveTestCases } from '../src/kernel/conformance.js';

describe('TEST-lieferant-live-test-cases (CR-GC-1194)', () => {
  it('nur it.todo: keine lebenden Faelle', () => {
    expect(liveTestCases({ source: "it.todo('a');\nit.todo('b');\n", fileName: 'x.test.ts' })).toEqual([]);
  });

  it('it lebt, it.skip/it.todo/xit/xtest nicht', () => {
    const q = "it('a', () => {});\nit.skip('b', () => {});\nit.todo('c');\nxit('d', () => {});\nxtest('e', () => {});\ntest('f', () => {});\nit.only('g', () => {});\n";
    expect(liveTestCases({ source: q, fileName: 'x.test.ts' })).toEqual(['a', 'f', 'g']);
  });

  it('describe allein ist kein Fall; unter describe.skip/xdescribe zaehlt nichts', () => {
    expect(liveTestCases({ source: "describe('d', () => {});\n", fileName: 'x.test.ts' })).toEqual([]);
    expect(liveTestCases({ source: "describe.skip('d', () => { it('a', () => {}); });\n", fileName: 'x.test.ts' })).toEqual([]);
    expect(liveTestCases({ source: "xdescribe('d', () => { it('a', () => {}); });\n", fileName: 'x.test.ts' })).toEqual([]);
    expect(liveTestCases({ source: "describe('d', () => { it('a', () => {}); });\n", fileName: 'x.test.ts' })).toEqual(['a']);
  });

  describe('extractCodeFacts + RC-15', () => {
    let root: string;
    const graph: Graph = {
      nodes: ['todo', 'lebt', 'fehlt'].map((n) => ({
        uid: `TEST-${n}`,
        type: 'TEST',
        name: n,
        description: '',
        attributes: { testRefs: [{ file: `tests/${n}.test.ts`, tool: 'vitest', result: 'passed', ranAt: '2026-12-01T10:00:00.000Z' }] },
      })),
      edges: [],
    };

    beforeEach(() => {
      root = mkdtempSync(join(tmpdir(), 'graphcode-live-'));
      mkdirSync(join(root, 'tests'), { recursive: true });
      writeFileSync(join(root, 'tests/todo.test.ts'), "it.todo('a');\n");
      writeFileSync(join(root, 'tests/lebt.test.ts'), "it('a', () => {});\nit.todo('b');\n");
    });
    afterEach(() => rmSync(root, { recursive: true, force: true }));

    it('liefert liveTestCases je vorhandener Datei, nichts fuer die fehlende', () => {
      const facts = extractCodeFacts({ graph, repoRoot: root });
      expect(facts.files['tests/todo.test.ts'].liveTestCases).toEqual([]);
      expect(facts.files['tests/lebt.test.ts'].liveTestCases).toEqual(['a']);
      expect(facts.files['tests/fehlt.test.ts'].exists).toBe(false);
      expect(facts.files['tests/fehlt.test.ts'].liveTestCases).toBeUndefined();
    });

    it('RC-15 meldet passed auf todo-only und auf fehlender Datei, schweigt auf lebender', () => {
      const v = conformanceEvaluation({ getGraph: () => graph, getRepoRoot: () => root }).violations.filter((x) => x.ruleId === 'RC-15');
      expect(v.map((x) => x.elementId).sort()).toEqual(['TEST-fehlt', 'TEST-todo']);
    });
  });
});
