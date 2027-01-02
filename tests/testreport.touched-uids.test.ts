/**
 * TEST-ingest-beruehrte-elemente (CR-GC-1112) — verifies REQ-ingest-beruehrte-elemente.
 *
 * graph_test_ingest schreibt touchedUids in den Gate-Eintrag, wie graph_mutate. Echter Kuzu-Store
 * im Temp-Ordner (nie das .graphcode des Repos), echtes Audit-Log, keine Mocks.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import type { MCPToolRegistry } from '../src/kernel/tool-contract.js';
import { alsFormatE } from './helpers/format-e.js';
import type { HarnessConfig, MutateCommand, MutateResult } from '@sigloch/contracts/harness';

const DATEI = 'tests/ingest-ziel.test.ts';

function makeHarness(repoRoot: string): GraphCodeHarness {
  mkdirSync(join(repoRoot, '.graphcode'), { recursive: true });
  const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(repoRoot, '.graphcode/kuzu') });
  const config: HarnessConfig = {
    repoRoot,
    scope: { workspaceId: 'ingt-ws', systemId: 'ingt-svc' },
    consumerType: 'agent',
    preCommitTimeout: 5000,
  };
  return new GraphCodeHarness({ config, storage });
}

const setup: MutateCommand[] = [
  { op: 'add-node', node: { uid: 'REQ-i-a', type: 'REQ', name: 'r-a', description: 'v0', attributes: { kinds: ['functional'] } } },
  { op: 'add-node', node: { uid: 'REQ-i-b', type: 'REQ', name: 'r-b', description: 'v0', attributes: { kinds: ['functional'] } } },
  {
    op: 'add-node',
    node: { uid: 'TEST-i-t', type: 'TEST', name: 't-t', description: '', attributes: { testRefs: [{ file: DATEI, tool: 'vitest' }] } },
  },
  { op: 'add-node', node: { uid: 'TEST-i-u', type: 'TEST', name: 't-u', description: '', attributes: {} } },
  { op: 'add-edge', edge: { sourceId: 'TEST-i-t', targetId: 'REQ-i-a', edgeType: 'verify', attributes: {} } },
  { op: 'add-edge', edge: { sourceId: 'TEST-i-u', targetId: 'REQ-i-b', edgeType: 'verify', attributes: {} } },
];

type WriteResult = MutateResult & { graphVersion: number };

describe('TEST-ingest-beruehrte-elemente (CR-GC-1112): graph_test_ingest schreibt touchedUids', () => {
  let repoRoot: string;
  let harness: GraphCodeHarness;
  let tools: MCPToolRegistry;

  const ingest = () =>
    tools.graph_test_ingest.handler({
      ingest: { art: 'results', results: [{ file: DATEI, result: 'passed', tool: 'vitest' }] },
      consumerId: 'verify-lane',
    }) as Promise<{ success: boolean; applied: number; graphVersion: number }>;

  const logEntries = (): Array<Record<string, unknown>> =>
    readFileSync(join(repoRoot, '.graphcode', 'audit.jsonl'), 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((l) => JSON.parse(l) as Record<string, unknown>);

  beforeEach(async () => {
    repoRoot = mkdtempSync(join(tmpdir(), 'graphcode-ingt-'));
    harness = makeHarness(repoRoot);
    await harness.initialize();
    // CR-GC-1194: ein neu gebundener testRef braucht die Datei, ein passed einen lebenden Fall.
    mkdirSync(join(repoRoot, 'tests'), { recursive: true });
    writeFileSync(join(repoRoot, 'tests/ingest-ziel.test.ts'), "it('a', () => {});\n");
    tools = bindToolsToHarness({ harness });
    const first = (await tools.graph_mutate.handler({ formatE: alsFormatE(setup, harness), consumerId: 'agent-i', baseVersion: 0 })) as WriteResult;
    expect(first.success).toBe(true);
  });

  afterEach(async () => {
    await harness.close();
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('AK1: der Ingest-Eintrag im Gate-Protokoll trägt touchedUids mit dem gemeldeten TEST', async () => {
    const res = await ingest();
    expect(res.success).toBe(true);
    expect(res.applied).toBe(1);
    const applied = logEntries().filter((e) => e.result === 'applied');
    const last = applied[applied.length - 1]!;
    expect(last.consumerId).toBe('verify-lane');
    expect(last.touchedUids).toContain('TEST-i-t');
  });

  it('AK2: ein Batch mit alter baseVersion auf ein anderes Element bekommt die Meldung ohne Überschneidung', async () => {
    const base = 1; // Version nach dem Aufbau in beforeEach
    expect((await ingest()).success).toBe(true);

    const upd: MutateCommand[] = [
      { op: 'update-node', node: { uid: 'REQ-i-b', type: 'REQ', name: 'r-b', description: 'v1', attributes: {} } },
    ];
    const stale = (await tools.graph_mutate.handler({ formatE: alsFormatE(upd, harness), consumerId: 'agent-i', baseVersion: base })) as WriteResult;
    expect(stale.success).toBe(false);
    const msg = stale.violations.find((v) => v.ruleId === 'OCC')?.message ?? '';
    expect(msg).toContain('none of changedUids');
    expect(msg).not.toContain('Re-read');
    expect(stale.staleDelta?.changedUids).toContain('TEST-i-t');
  });
});
