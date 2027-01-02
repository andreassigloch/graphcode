/**
 * TEST-mutate-ergebnisfelder (CR-GC-1194, Satz 2) — `graph_mutate` setzt kein Ergebnisfeld
 * (result, ranAt, evidence) eines testRefs neu oder anders; Ergebnisse schreibt nur `graph_test_ingest`.
 * Unveraendert mitgeschickt und Entfernen bleiben frei.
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
import { alsFormatE } from './helpers/format-e.js';
import type { HarnessConfig, MutateCommand } from '@sigloch/contracts/harness';

const DATEI = 'tests/da.test.ts';
const RAN_AT = '2026-12-01T10:00:00.000Z';
const mitErgebnis = { file: DATEI, tool: 'vitest', result: 'passed', ranAt: RAN_AT };
const ohneErgebnis = { file: DATEI, tool: 'vitest' };

const setze = (testRefs: unknown[], name = 't'): MutateCommand => ({ op: 'update-node', node: { uid: 'TEST-x', name, attributes: { testRefs } } });

describe('TEST-mutate-ergebnisfelder (CR-GC-1194)', () => {
  let root: string;
  let harness: GraphCodeHarness;
  let tools: MCPToolRegistry;

  const mutiere = async (commands: MutateCommand[]) =>
    (await tools.graph_mutate.handler({ formatE: alsFormatE(commands, harness), consumerId: 'ergebnis-test' })) as {
      success: boolean;
      violations: Array<{ ruleId: string; message: string }>;
    };
  const refsVon = (uid: string) => (harness.getGraph().nodes.find((n) => n.uid === uid)?.attributes as { testRefs?: Array<Record<string, unknown>> }).testRefs;

  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'graphcode-ergebnis-'));
    mkdirSync(join(root, 'tests'), { recursive: true });
    mkdirSync(join(root, '.graphcode'), { recursive: true });
    writeFileSync(join(root, DATEI), "it('a', () => {});\n");
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(root, '.graphcode/kuzu') });
    const config: HarnessConfig = { repoRoot: root, scope: { workspaceId: 'ws', systemId: 'svc' }, consumerType: 'agent', preCommitTimeout: 5000 };
    harness = new GraphCodeHarness({ config, storage });
    await harness.initialize();
    tools = bindToolsToHarness({ harness });
    // Der Bestand: ein TEST mit Ergebnis — das Gate selbst nimmt es an (Ingest, Replay, Reseed laufen so).
    const seed = await harness.mutate({ commands: [{ op: 'add-node', node: { uid: 'TEST-x', type: 'TEST', name: 't', description: '', attributes: { testRefs: [mitErgebnis] } } }] });
    expect(seed.success).toBe(true);
  });

  afterEach(async () => {
    await harness.close();
    rmSync(root, { recursive: true, force: true });
  });

  it('neuer TEST mit result von Hand: block, nennt TEST, Datei und Feld', async () => {
    const r = await mutiere([{ op: 'add-node', node: { uid: 'TEST-neu', type: 'TEST', name: 'n', description: '', attributes: { testRefs: [mitErgebnis] } } }]);
    expect(r.success).toBe(false);
    const v = r.violations.find((x) => x.ruleId === 'ERGEBNIS');
    expect(v?.message).toContain('TEST-neu');
    expect(v?.message).toContain(DATEI);
    expect(v?.message).toContain('result');
    expect(harness.getGraph().nodes.some((n) => n.uid === 'TEST-neu')).toBe(false);
  });

  it('result von passed auf failed von Hand: block, Alteintrag bleibt', async () => {
    const r = await mutiere([setze([{ ...mitErgebnis, result: 'failed' }])]);
    expect(r.success).toBe(false);
    expect(refsVon('TEST-x')?.[0].result).toBe('passed');
  });

  it('ranAt allein anders: block', async () => {
    const r = await mutiere([setze([{ ...mitErgebnis, ranAt: '2026-12-02T10:00:00.000Z' }])]);
    expect(r.success).toBe(false);
    expect(r.violations.some((x) => x.ruleId === 'ERGEBNIS' && x.message.includes('ranAt'))).toBe(true);
  });

  it('evidence allein neu gesetzt: block', async () => {
    const r = await mutiere([setze([{ ...mitErgebnis, evidence: 'docs/protokoll.md' }])]);
    expect(r.success).toBe(false);
    expect(r.violations.some((x) => x.ruleId === 'ERGEBNIS' && x.message.includes('evidence'))).toBe(true);
  });

  it('ein neuer Eintrag mit result neben dem alten: block', async () => {
    const r = await mutiere([setze([mitErgebnis, { file: 'tests/da.test.ts', case: 'b', tool: 'vitest', result: 'passed' }])]);
    expect(r.success).toBe(false);
  });

  it('unveraendert mitgeschickt (Namensaenderung): angewandt', async () => {
    const r = await mutiere([setze([mitErgebnis], 'neuer Name')]);
    expect(r.success).toBe(true);
    expect(refsVon('TEST-x')?.[0].result).toBe('passed');
  });

  it('result mitgeschickt, ranAt fehlt (Agentensicht): angewandt', async () => {
    const r = await mutiere([setze([{ file: DATEI, tool: 'vitest', result: 'passed' }], 'neuer Name')]);
    expect(r.success).toBe(true);
  });

  it('Ergebnis entfernt (Fix-Hint von RC-15): angewandt', async () => {
    const r = await mutiere([setze([ohneErgebnis])]);
    expect(r.success).toBe(true);
    expect(refsVon('TEST-x')?.[0].result).toBeUndefined();
  });

  it('graph_test_ingest schreibt das Ergebnis weiterhin', async () => {
    await mutiere([setze([ohneErgebnis])]);
    const a = (await tools.graph_test_ingest.handler({ ingest: { art: 'results', results: [{ file: DATEI, result: 'failed' }] } })) as { success: boolean; applied: number };
    expect(a.success).toBe(true);
    expect(a.applied).toBe(1);
    expect(refsVon('TEST-x')?.[0].result).toBe('failed');
  });

  it('das Gate selbst bleibt offen (Replay, Reseed, Seeds): harness.mutate mit result wird angewandt', async () => {
    const r = await harness.mutate({ commands: [setze([{ ...mitErgebnis, result: 'failed' }])] });
    expect(r.success).toBe(true);
  });
});
