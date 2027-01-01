/**
 * TEST-testreport-ungueltige-testrefs (CR-GC-1052) — Ingest und Gate melden, was geschah.
 *
 * Teil 1: Traegt ein TEST-Knoten `testRefs`, die ungueltig sind, meldet planIngest uid und Fehler
 * (Wortlaut wie report.ts: `invalid testRefs: <Fehler>`), nicht "no TEST node carries ...".
 * Teil 2: Ein vom Gate abgelehnter Zug meldet appliedCommands 0.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import type { Graph } from '@sigloch/graph-api-core';
import { readTestRefs } from '@sigloch/contracts/se';
import type { HarnessConfig, MutateCommand } from '@sigloch/contracts/harness';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { planIngest, type KopfZugang } from '../src/projections/verification-report.js';

const KOPF: KopfZugang = { relativ: (f) => f, lies: () => '// kein Kopf\ncode();', tool: () => 'vitest', lebendeFaelle: () => 1 };

const graphMit = (attributes: Record<string, unknown>): Graph =>
  ({
    nodes: [{ uid: 'TEST-kaputt', type: 'TEST', name: 'kaputt', description: 'x', attributes }],
    edges: [],
  }) as unknown as Graph;

describe('planIngest: ungueltige testRefs (CR-GC-1052)', () => {
  it('meldet uid und Fehler statt "no TEST node carries ..."', () => {
    const attributes = { testRefs: [{ file: 'tests/a.test.ts', tool: 'vitest', result: 'bestanden' }] };
    const read = readTestRefs(attributes);
    expect(read.state).toBe('invalid');
    const fehler = read.state === 'invalid' ? read.error : '';
    const plan = planIngest(graphMit(attributes), [{ file: 'tests/a.test.ts', result: 'pass' } as never], KOPF);
    expect(plan.unresolved).toHaveLength(1);
    const grund = plan.unresolved[0].reason;
    expect(grund).toContain('TEST-kaputt');
    expect(grund).toContain(`invalid testRefs: ${fehler}`);
    expect(grund).not.toContain('no TEST node carries');
  });

  it('ohne ungueltigen Knoten bleibt die alte Meldung', () => {
    const plan = planIngest(graphMit({}), [{ file: 'tests/a.test.ts', result: 'pass' } as never], KOPF);
    expect(plan.unresolved[0].reason).toContain('no TEST node carries');
  });
});

describe('Gate-Ablehnung (CR-GC-1052)', () => {
  let repoRoot: string;
  let harness: GraphCodeHarness;
  beforeEach(async () => {
    repoRoot = mkdtempSync(join(tmpdir(), 'graphcode-abl-'));
    mkdirSync(join(repoRoot, '.graphcode'), { recursive: true });
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(repoRoot, '.graphcode/kuzu') });
    const config: HarnessConfig = { repoRoot, scope: { workspaceId: 'abl-ws', systemId: 'abl' }, consumerType: 'agent', preCommitTimeout: 5000 };
    harness = new GraphCodeHarness({ config, storage });
    await harness.initialize();
  });
  afterEach(async () => {
    await harness.close();
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('ein von einer Regel blockierter Zug meldet appliedCommands 0', async () => {
    // TEST-Kante auf unbekanntem Typ ist ein STRUCT-Fehler; so wird Schritt 4 (BLOCK) erreicht.
    const commands: MutateCommand[] = [
      { op: 'add-node', node: { uid: 'XX-a', type: 'GIBTS-NICHT', name: 'a', description: 'a', attributes: {} } },
      { op: 'add-node', node: { uid: 'XX-b', type: 'GIBTS-NICHT', name: 'b', description: 'b', attributes: {} } },
    ];
    const result = await harness.mutate({ commands });
    expect(result.success).toBe(false);
    expect(result.tier).toBe('block');
    expect(result.appliedCommands).toBe(0);
  });
});
