/**
 * TEST-ingest-datei-und-faelle (CR-GC-1194, Satz 3) — `graph_test_ingest` nimmt kein `passed` an
 * fuer eine Datei ohne lebenden Testfall (fehlend oder nur `it.todo`). Die Datei steht dann in
 * `unresolved` mit Grund; ein altes Ergebnis bleibt, ausser die Rücknahme trifft es ohnehin.
 *
 * Echter Kuzu im mkdtemp, echte Werkzeugschicht — keine Mocks.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import type { MCPToolRegistry } from '../src/kernel/tool-contract.js';
import type { HarnessConfig, MutateCommand } from '@sigloch/contracts/harness';

interface Antwort {
  success: boolean;
  applied: number;
  unresolved: Array<{ file: string; reason: string }>;
  withdrawn: Array<{ testUid: string; file: string }>;
}

const TODO = 'tests/todo.test.ts';
const LEBT = 'tests/lebt.test.ts';
const FEHLT = 'tests/fehlt.test.ts';
const ALT = 'tests/alt.test.ts';
const KOPF = 'tests/kopf.test.ts';
const PROTOKOLL = 'docs/protokoll.md';
const test = (uid: string, testRefs?: unknown[]): MutateCommand => ({
  op: 'add-node',
  node: { uid, type: 'TEST', name: uid, description: '', attributes: testRefs ? { testRefs } : {} },
});

describe('TEST-ingest-datei-und-faelle (CR-GC-1194)', () => {
  let root: string;
  let harness: GraphCodeHarness;
  let tools: MCPToolRegistry;

  const ingest = async (results: unknown[], changeSet?: string[]) =>
    (await tools.graph_test_ingest.handler({ ingest: { art: 'results', results, ...(changeSet ? { changeSet } : {}) } })) as Antwort;
  const eintrag = (uid: string) =>
    (harness.getGraph().nodes.find((n) => n.uid === uid)?.attributes as { testRefs?: Array<Record<string, unknown>> }).testRefs?.[0];

  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'graphcode-ingest-faelle-'));
    mkdirSync(join(root, 'tests'), { recursive: true });
    mkdirSync(join(root, 'docs'), { recursive: true });
    mkdirSync(join(root, '.graphcode'), { recursive: true });
    writeFileSync(join(root, TODO), "it.todo('a');\n");
    writeFileSync(join(root, ALT), "it.todo('a');\n");
    writeFileSync(join(root, LEBT), "it('a', () => {});\n");
    writeFileSync(join(root, FEHLT), "it('a', () => {});\n");
    writeFileSync(join(root, KOPF), "// TEST-kopf\nit.todo('a');\n");
    writeFileSync(join(root, PROTOKOLL), '# Protokoll\n');
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(root, '.graphcode/kuzu') });
    const config: HarnessConfig = { repoRoot: root, scope: { workspaceId: 'ws', systemId: 'svc' }, consumerType: 'agent', preCommitTimeout: 5000 };
    harness = new GraphCodeHarness({ config, storage });
    await harness.initialize();
    tools = bindToolsToHarness({ harness });
    const ref = (file: string, extra: Record<string, unknown> = {}) => ({ file, tool: 'vitest', ...extra });
    const seed = await harness.mutate({ commands: [
      test('TEST-todo', [ref(TODO)]),
      test('TEST-lebt', [ref(LEBT)]),
      test('TEST-fehlt', [ref(FEHLT)]),
      test('TEST-alt', [ref(ALT, { result: 'passed', ranAt: '2026-12-01T10:00:00.000Z' })]),
      test('TEST-m', [{ file: PROTOKOLL, tool: 'manuell' }]),
      test('TEST-kopf'),
    ] });
    expect(seed.violations.filter((v) => v.severity === 'error')).toEqual([]);
    rmSync(join(root, FEHLT)); // gebunden, dann verschwunden
  });

  afterEach(async () => {
    await harness.close();
    rmSync(root, { recursive: true, force: true });
  });

  it('passed auf einer Datei mit nur it.todo: unresolved mit Grund, nichts geschrieben', async () => {
    const a = await ingest([{ file: TODO, result: 'passed' }]);
    expect(a.applied).toBe(0);
    expect(a.unresolved).toHaveLength(1);
    expect(a.unresolved[0].file).toBe(TODO);
    expect(a.unresolved[0].reason).toContain('no live test case');
    expect(eintrag('TEST-todo')?.result).toBeUndefined();
  });

  it('passed auf einer fehlenden Datei: unresolved mit Grund', async () => {
    const a = await ingest([{ file: FEHLT, result: 'passed' }]);
    expect(a.applied).toBe(0);
    expect(a.unresolved[0].reason).toContain('missing');
    expect(eintrag('TEST-fehlt')?.result).toBeUndefined();
  });

  it('passed auf einer Datei mit lebendem Fall: angenommen', async () => {
    const a = await ingest([{ file: LEBT, result: 'passed' }]);
    expect(a.applied).toBe(1);
    expect(a.unresolved).toEqual([]);
    expect(eintrag('TEST-lebt')?.result).toBe('passed');
  });

  it('failed auf einer Datei mit nur it.todo: wie bisher angenommen', async () => {
    const a = await ingest([{ file: TODO, result: 'failed' }]);
    expect(a.unresolved).toEqual([]);
    expect(eintrag('TEST-todo')?.result).toBe('failed');
  });

  it('tool manuell mit evidence auf einer Datei ohne Fall: angenommen', async () => {
    const a = await ingest([{ file: PROTOKOLL, result: 'passed', tool: 'manuell', evidence: PROTOKOLL }]);
    expect(a.unresolved).toEqual([]);
    expect(eintrag('TEST-m')?.result).toBe('passed');
  });

  it('Kopf-Bindung einer Datei ohne lebenden Fall: unresolved', async () => {
    const a = await ingest([{ file: KOPF, result: 'passed', tool: 'vitest' }]);
    expect(a.applied).toBe(0);
    expect(a.unresolved[0].reason).toContain('no live test case');
    expect(eintrag('TEST-kopf')).toBeUndefined();
  });

  it('abgelehnte Datei zaehlt nicht als frisch: die Ruecknahme trifft das alte passed', async () => {
    const a = await ingest([{ file: ALT, result: 'passed' }], ['TEST-alt']);
    expect(a.unresolved[0].reason).toContain('no live test case');
    expect(a.withdrawn.some((w) => w.testUid === 'TEST-alt')).toBe(true);
    expect(eintrag('TEST-alt')?.result).toBeUndefined();
  });
});
