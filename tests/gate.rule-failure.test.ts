/**
 * TEST-gate-survives-rule-failure (CR-GC-1276) — eine werfende Regel lehnt den Zug mit Grund ab,
 * lässt den Store unverändert und der nächste Zug geht durch.
 *
 * Die werfende Regel wird in die echte Regel-Engine der Harness eingetragen; kein Mock.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import type { MutateCommand } from '@sigloch/contracts/harness';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { exportGraphJson } from '../src/projections/exporter.js';
import { ARCH_FIXTURE, makeSteeringConfig } from './fixtures/steering-graphs.js';

const GRUND = 'Regel T-WIRFT kann diesen Stand nicht auswerten';

const modul = (uid: string): MutateCommand[] => [
  { op: 'add-node', node: { uid, type: 'MOD', name: uid, description: '', attributes: {} } },
];

describe('TEST-gate-survives-rule-failure: das Gate überlebt eine werfende Regel', () => {
  let tmp: string;
  let harness: GraphCodeHarness;

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-rule-failure-'));
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    harness = new GraphCodeHarness({ config: makeSteeringConfig(tmp), storage });
    await harness.initialize();
    await harness.importGraph(ARCH_FIXTURE);
    // Wirft nur auf dem Kandidaten mit MOD-poison: der Fehler entsteht mitten im Zug.
    harness['engine'].register([
      {
        id: 'T-WIRFT',
        name: 'werfende Regel',
        severity: 'error',
        evaluate: (graph) => {
          if (graph.nodes.some((n) => n.uid === 'MOD-poison')) throw new Error(GRUND);
          return [];
        },
      },
    ]);
  });

  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('der Zug wird mit dem Grund abgelehnt, der Store bleibt, der nächste Zug geht durch', async () => {
    const vorher = exportGraphJson({ graph: harness.getGraph() });

    await expect(harness.mutate({ commands: modul('MOD-poison') })).rejects.toThrow(GRUND);

    expect(exportGraphJson({ graph: harness.getGraph() })).toBe(vorher);
    await harness.loadGraph();
    expect(exportGraphJson({ graph: harness.getGraph() })).toBe(vorher);

    const danach = await harness.mutate({ commands: modul('MOD-healthy') });
    expect(danach.success, JSON.stringify(danach.violations)).toBe(true);
    await harness.loadGraph();
    const uids = harness.getGraph().nodes.map((n) => n.uid);
    expect(uids).toContain('MOD-healthy');
    expect(uids).not.toContain('MOD-poison');
  });
});
