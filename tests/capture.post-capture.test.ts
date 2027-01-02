/**
 * TEST-capture (CR-GC-1276) — Kandidaten des Agenten gehen als Format-E durch graph_mutate und das Gate.
 *
 * Echtes Werkzeug, echte Harness, Disk-Kuzu im Temp-Ordner, keine Mocks.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { ARCH_FIXTURE, makeSteeringConfig } from './fixtures/steering-graphs.js';

type Antwort = { success: boolean; tier: string; violations: { ruleId: string; severity: string }[] };

/** Wie der Agent aus einem Satz Text einen Kandidaten bildet: Anforderung mit Test, an UC-review. */
const KANDIDAT = [
  '## Nodes',
  '### REQ',
  '+ REQ-candidate|A reviewer reads every applied batch for 90 days. [__name:Audit retention]',
  '### TEST',
  '+ TEST-candidate|Writes a batch and reads it back after 90 days. [__name:Audit retention test]',
  '## Edges',
  '+ TEST-candidate -verify-> REQ-candidate',
  '+ UC-review -compose-> REQ-candidate',
].join('\n');

/** Derselbe Kandidat ohne Test: die Regel jedes anderen Zugs (R-01) gilt auch hier. */
const OHNE_TEST = [
  '## Nodes',
  '### REQ',
  '+ REQ-untested|A requirement nobody verifies. [__name:Untested]',
  '## Edges',
  '+ UC-review -compose-> REQ-untested',
].join('\n');

describe('TEST-capture: Kandidaten aus Text gehen durch graph_mutate und das Gate', () => {
  let tmp: string;
  let harness: GraphCodeHarness;

  const schreibe = async (formatE: string): Promise<Antwort> =>
    (await bindToolsToHarness({ harness }).graph_mutate.handler({ formatE, violations: 'full' })) as Antwort;
  const uids = (): string[] => harness.getGraph().nodes.map((n) => n.uid);

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-capture-'));
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    harness = new GraphCodeHarness({ config: makeSteeringConfig(tmp), storage });
    await harness.initialize();
    await harness.importGraph(ARCH_FIXTURE);
  });

  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('ein regelkonformer Kandidat landet im Store', async () => {
    const res = await schreibe(KANDIDAT);
    expect(res.success, JSON.stringify(res.violations)).toBe(true);
    await harness.loadGraph();
    expect(uids()).toEqual(expect.arrayContaining(['REQ-candidate', 'TEST-candidate']));
  });

  it('ein regelverletzender Kandidat wird vom Gate geblockt und landet nicht', async () => {
    const res = await schreibe(OHNE_TEST);
    expect(res.success).toBe(false);
    expect(res.tier).toBe('block');
    expect(res.violations.map((v) => v.ruleId)).toContain('R-01');
    await harness.loadGraph();
    expect(uids()).not.toContain('REQ-untested');
  });
});
