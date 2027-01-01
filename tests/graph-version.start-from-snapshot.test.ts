/**
 * CR-GC-1111 — graphVersion springt in einem neuen Arbeitsordner nicht auf 0.
 *
 * Ein Arbeitsordner (git worktree) hat ein leeres `.graphcode/`: kein Protokoll, kein Store.
 * Der Start befuellt den Store aus `docs/graph/*.graph.json`. Die Version darf danach nicht
 * unter dem Trailer `graphVersion` dieses Snapshots liegen, und ein Start ohne Modellzug
 * aendert den Snapshot nicht (auch nicht beim Herunterfahren).
 *
 * Reale Disk-Kuzu, echtes Gate, kein Mock.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsWithContext } from '../src/surface/mcp-tools.js';
import { registerAutoExport } from '../src/projections/auto-export.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';
import { alsEingabe } from './helpers/format-e.js';

const SNAPSHOT = 'docs/graph/graphcode.graph.json';
const TRAILER = 1848;

let repoRoot: string;
let harness: GraphCodeHarness | undefined;

async function openHarness(): Promise<GraphCodeHarness> {
  const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(repoRoot, '.graphcode/kuzu') });
  const config: HarnessConfig = {
    repoRoot,
    scope: { workspaceId: 'demo-ws', systemId: 'graphcode' },
    consumerType: 'agent',
    preCommitTimeout: 5000,
  };
  const h = new GraphCodeHarness({ config, storage });
  await h.initialize();
  return h;
}

beforeEach(async () => {
  repoRoot = mkdtempSync(join(tmpdir(), 'graphcode-version-'));
  mkdirSync(join(repoRoot, '.graphcode'), { recursive: true });
  // Ein Snapshot mit Trailer N, erzeugt durch einen echten Zug und Export.
  const first = await openHarness();
  const { registry } = bindToolsWithContext(first);
  await registry.graph_mutate.handler(
    alsEingabe({
      commands: [
        { op: 'add-node', node: { uid: 'FUNC-version-probe', type: 'FUNC', name: 'Versions-Sonde', description: 'Prueft den Startwert der Version.', attributes: {} } },
      ],
      consumerId: 'version-test',
    }),
  );
  await registry.graph_export.handler({ force: false });
  await first.close?.();
  const file = join(repoRoot, SNAPSHOT);
  const json = JSON.parse(readFileSync(file, 'utf8')) as Record<string, unknown>;
  writeFileSync(file, JSON.stringify({ ...json, graphVersion: TRAILER }, null, 2) + '\n');
  // Neuer Arbeitsordner: .graphcode/ leer.
  rmSync(join(repoRoot, '.graphcode'), { recursive: true, force: true });
  mkdirSync(join(repoRoot, '.graphcode'), { recursive: true });
});

afterEach(async () => {
  await harness?.close?.();
  harness = undefined;
  rmSync(repoRoot, { recursive: true, force: true });
});

describe('Startwert der graphVersion aus dem Snapshot', () => {
  it('ein aus dem Snapshot befuellter Store beginnt nicht unter dem Trailer', async () => {
    harness = await openHarness();
    await harness.seedFromJson();
    const { ctx } = bindToolsWithContext(harness);
    expect(ctx.graphVersion()).toBeGreaterThanOrEqual(TRAILER);
  });

  it('ein Start ohne Modellzug aendert den Snapshot nicht, auch nicht beim Herunterfahren', async () => {
    const before = readFileSync(join(repoRoot, SNAPSHOT), 'utf8');
    harness = await openHarness();
    await harness.seedFromJson();
    const { registry } = bindToolsWithContext(harness);
    const autoExport = registerAutoExport({ harness, graphExport: registry.graph_export });
    await autoExport.flush();
    expect(readFileSync(join(repoRoot, SNAPSHOT), 'utf8')).toBe(before);
  });

  it('der erste Zug zaehlt ab dem Trailer weiter', async () => {
    harness = await openHarness();
    await harness.seedFromJson();
    const { registry, ctx } = bindToolsWithContext(harness);
    await registry.graph_mutate.handler(
      alsEingabe({
        commands: [{ op: 'add-node', node: { uid: 'FUNC-version-probe-2', type: 'FUNC', name: 'Sonde zwei', description: 'Zweiter Zug.', attributes: {} } }],
        consumerId: 'version-test',
      }),
    );
    expect(ctx.graphVersion()).toBe(TRAILER + 1);
  });
});
