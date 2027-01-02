/**
 * TEST-occ-delta (CR-GC-1072) — verifies REQ-occ-delta-vollstaendig.
 *
 * Die OCC-Ablehnung nennt in staleDelta.changedUids jedes berührte Element, auch die Nachbarn eines
 * gelöschten Knotens und die Knoten an umgehängten Kanten, und sagt, wann derselbe Batch ohne
 * neues Lesen erneut gesendet werden darf. Echter Kuzu-Store im Temp-Ordner, echtes Audit-Log, keine Mocks.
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

function makeHarness(repoRoot: string): GraphCodeHarness {
  mkdirSync(join(repoRoot, '.graphcode'), { recursive: true });
  const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(repoRoot, '.graphcode/kuzu') });
  const config: HarnessConfig = {
    repoRoot,
    scope: { workspaceId: 'occd-ws', systemId: 'occd-svc' },
    consumerType: 'agent',
    preCommitTimeout: 5000,
  };
  return new GraphCodeHarness({ config, storage });
}

const req = (suffix: string): MutateCommand => ({
  op: 'add-node',
  node: { uid: `REQ-d-${suffix}`, type: 'REQ', name: `r-${suffix}`, description: 'v0', attributes: { kinds: ['functional'] } },
});
const test = (suffix: string): MutateCommand => ({
  op: 'add-node',
  node: { uid: `TEST-d-${suffix}`, type: 'TEST', name: `t-${suffix}`, description: '', attributes: {} },
});
const verify = (t: string, r: string): MutateCommand => ({
  op: 'add-edge',
  edge: { sourceId: `TEST-d-${t}`, targetId: `REQ-d-${r}`, edgeType: 'verify', attributes: {} },
});

type WriteResult = MutateResult & { graphVersion: number };

describe('TEST-occ-delta (CR-GC-1072): OCC-Ablehnung mit vollständigem Delta', () => {
  let repoRoot: string;
  let harness: GraphCodeHarness;
  let tools: MCPToolRegistry;

  const send = (cmds: MutateCommand[], baseVersion: number, consumerId = 'agent-d') =>
    tools.graph_mutate.handler({ formatE: alsFormatE(cmds, harness), consumerId, baseVersion }) as Promise<WriteResult>;

  beforeEach(async () => {
    repoRoot = mkdtempSync(join(tmpdir(), 'graphcode-occd-'));
    harness = makeHarness(repoRoot);
    await harness.initialize();
    tools = bindToolsToHarness({ harness });
  });

  afterEach(async () => {
    await harness.close();
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('AK1: ein gelöschter Knoten nennt den Nachbarn seiner Kante in changedUids', async () => {
    // v1: REQ-x mit zwei Tests, TEST-n hängt per Kante an REQ-x.
    expect((await send([req('x'), test('x'), test('n'), verify('x', 'x'), verify('n', 'x')], 0)).success).toBe(true);
    // v2: ein Fremder löscht N; die Kante X–N geht mit.
    expect((await send([{ op: 'delete-node', uid: 'TEST-d-n' }], 1, 'fremder')).success).toBe(true);
    // Batch 2 auf X mit der Basis aus v1.
    const stale = await send([{ op: 'update-node', node: { uid: 'REQ-d-x', type: 'REQ', name: 'r-x', description: 'v1', attributes: {} } }], 1);
    expect(stale.success).toBe(false);
    expect(stale.staleDelta?.changedUids).toContain('TEST-d-n');
    expect(stale.staleDelta?.changedUids).toContain('REQ-d-x');
    expect(stale.staleDelta?.entries[0]?.changedUids).toContain('REQ-d-x');
  });

  it('AK2: merge-nodes nennt die Knoten an den umgehängten Kanten', async () => {
    // v1: TEST-m1 prüft REQ-x, TEST-m2 prüft REQ-y.
    expect((await send([req('x'), req('y'), test('x'), test('y'), test('m1'), test('m2'),
      verify('x', 'x'), verify('y', 'y'), verify('m1', 'x'), verify('m2', 'y')], 0)).success).toBe(true);
    // v2: m1 geht in m2 auf; die Kante m1→REQ-x hängt nun an m2.
    expect((await send([{ op: 'merge-nodes', sourceUid: 'TEST-d-m1', targetUid: 'TEST-d-m2' }], 1, 'fremder')).success).toBe(true);
    const stale = await send([{ op: 'update-node', node: { uid: 'REQ-d-x', type: 'REQ', name: 'r-x', description: 'v1', attributes: {} } }], 1);
    expect(stale.success).toBe(false);
    expect(stale.staleDelta?.changedUids).toContain('REQ-d-x');
    expect(stale.staleDelta?.changedUids).toContain('TEST-d-m2');
  });

  it('AK3: die Meldung nennt currentVersion und den Fall ohne Überschneidung', async () => {
    expect((await send([req('a'), test('a'), verify('a', 'a')], 0)).success).toBe(true);
    const stale = await send([req('b'), test('b'), verify('b', 'b')], 0);
    expect(stale.success).toBe(false);
    const msg = stale.violations.find((v) => v.ruleId === 'OCC')?.message ?? '';
    expect(stale.staleDelta?.currentVersion).toBe(1);
    expect(msg).toContain('none of changedUids');
    expect(msg).toContain('baseVersion = 1');
    expect(msg).toContain('relies on a value or an absence you read');
  });

  it('AK4: ohne Überschneidung wird derselbe Batch mit baseVersion = currentVersion angenommen', async () => {
    expect((await send([req('a'), test('a'), verify('a', 'a')], 0)).success).toBe(true);
    const batch = [req('b'), test('b'), verify('b', 'b')];
    const stale = await send(batch, 0);
    expect(stale.success).toBe(false);
    const current = stale.staleDelta!.currentVersion;
    // keine Überschneidung mit dem, was der Batch berührt
    expect(stale.staleDelta!.changedUids.filter((u) => u.endsWith('-b'))).toEqual([]);
    const again = await send(batch, current);
    expect(again.success).toBe(true);
    expect(again.graphVersion).toBe(current + 1);
  });

  it('Altbestand (Variante B): ein angewandter Eintrag ohne touchedUids im Bereich → „re-read“ wie heute', async () => {
    expect((await send([req('a'), test('a'), verify('a', 'a')], 0)).success).toBe(true);
    await harness.close();
    // Eintrag aus der Zeit vor dem Feld: touchedUids aus dem Protokoll entfernen.
    const logPath = join(repoRoot, '.graphcode', 'audit.jsonl');
    const alt = readFileSync(logPath, 'utf8')
      .split('\n')
      .filter(Boolean)
      .map((line) => {
        const e = JSON.parse(line) as Record<string, unknown>;
        delete e.touchedUids;
        return JSON.stringify(e);
      })
      .join('\n') + '\n';
    writeFileSync(logPath, alt);
    harness = makeHarness(repoRoot);
    await harness.initialize();
    tools = bindToolsToHarness({ harness });

    const stale = await send([req('b'), test('b'), verify('b', 'b')], 0);
    expect(stale.success).toBe(false);
    const msg = stale.violations.find((v) => v.ruleId === 'OCC')?.message ?? '';
    expect(msg).toContain('Re-read');
    expect(msg).not.toContain('none of changedUids');
    expect(msg).toContain('1 of 1');
    expect(stale.staleDelta?.entries[0]?.changedUids).toEqual([]);
  });
});
