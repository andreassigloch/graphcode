/**
 * TEST-code-quality (CR-GC-1276) — derselbe Zug, ob als Werkzeugaufruf eines Agenten oder direkt,
 * läuft durch dasselbe Gate und wird gegen dieselben Regeln geprüft.
 *
 * Echte Harness, Disk-Kuzu im Temp-Ordner, keine Mocks.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { exportGraphJson } from '../src/projections/exporter.js';
import { ARCH_FIXTURE, makeSteeringConfig } from './fixtures/steering-graphs.js';

type Befund = { ruleId: string; severity: string; elementId?: string };

const AGENT = [
  '## Nodes',
  '### REQ',
  '+ REQ-unverified|A requirement nobody committed to verify. [__name:Unverified]',
  '## Edges',
  '+ UC-review -compose-> REQ-unverified',
].join('\n');

const fehler = (violations: readonly Befund[]): string[] =>
  violations.filter((v) => v.severity === 'error').map((v) => `${v.ruleId} ${v.elementId ?? ''}`).sort();

describe('TEST-code-quality: ein Gate und ein Regelsatz für jeden Schreiber', () => {
  let tmp: string;
  let harness: GraphCodeHarness;

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-quality-'));
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    harness = new GraphCodeHarness({ config: makeSteeringConfig(tmp), storage });
    await harness.initialize();
    await harness.importGraph(ARCH_FIXTURE);
  });

  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('der regelverletzende Zug wird auf beiden Wegen mit demselben Befund geblockt', async () => {
    const vorher = exportGraphJson({ graph: harness.getGraph() });

    const alsAgent = (await bindToolsToHarness({ harness }).graph_mutate.handler({
      formatE: AGENT,
      violations: 'full',
    })) as { success: boolean; violations: Befund[] };
    const direkt = await harness.mutate({
      commands: [
        {
          op: 'add-node',
          node: {
            uid: 'REQ-unverified',
            type: 'REQ',
            name: 'Unverified',
            description: 'A requirement nobody committed to verify.',
            attributes: {},
          },
        },
        { op: 'add-edge', edge: { sourceId: 'UC-review', targetId: 'REQ-unverified', edgeType: 'compose', attributes: {} } },
      ],
    });

    expect(alsAgent.success).toBe(false);
    expect(direkt.success).toBe(false);
    expect(fehler(direkt.violations)).toContain('R-01 REQ-unverified');
    expect(fehler(alsAgent.violations)).toEqual(fehler(direkt.violations));

    // Keiner der beiden Wege hat etwas hinterlassen.
    await harness.loadGraph();
    expect(exportGraphJson({ graph: harness.getGraph() })).toBe(vorher);
  });
});
