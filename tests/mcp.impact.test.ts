/**
 * TEST-impact-subgraph — graph_impact returns ONLY the affected subgraph (REQ-query-precision / R6 / R12).
 *
 * Seeds the real graphcode.graph.json (full SSOT graph) into a disk Kuzu harness.
 * Calls graph_impact on a node that has known dependents (MOD-harness, which has multiple
 * outgoing edges in the graph). Asserts:
 *   (a) the returned slice contains the root node itself;
 *   (b) the slice is STRICTLY SMALLER than the full graph (no full dump);
 *   (c) graph_expand with depth+1 returns a larger (or equal) subgraph;
 *   (d) the slice serialises as valid Format-E text.
 */
import { describe, it, expect, beforeAll, beforeEach, afterAll, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { mitFeld } from './helpers/antwort.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';

const REPO_ROOT = join(__dirname, '..');

function makeConfig(repoRoot: string): HarnessConfig {
  return {
    repoRoot,
    scope: { workspaceId: 'test-ws', systemId: 'graphcode' },
    consumerType: 'system',
    preCommitTimeout: 5000,
  };
}

describe('TEST-impact-subgraph: graph_impact precision (R6/R12)', () => {
  let tmp: string;
  let harness: GraphCodeHarness;

  beforeAll(async () => {
    // Die Fälle lesen nur: einmal laden statt je Fall, das Laden kostet rund 5 s (CR-GC-1262).
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-impact-'));
    const kuzuPath = join(tmp, 'kuzu');
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: kuzuPath });
    // Real repo root so seedFromJson() finds docs/graph/graphcode.graph.json;
    // lockDir = the temp store's dir, not repoRoot/.graphcode (a live dev server owns that, CR-GC-218).
    harness = new GraphCodeHarness({ config: makeConfig(REPO_ROOT), storage, lockDir: tmp });
    await harness.initialize();
    await harness.seedFromJson();
  });

  afterAll(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('(a) graph_impact returns a slice containing the root node', async () => {
    const registry = bindToolsToHarness({ harness });
    const { rootId, nodeCount, formatE } = await registry['graph_impact'].handler({
      id: 'MOD-kernel',
      depth: 1,
    });

    expect(rootId).toBe('MOD-kernel');
    expect(nodeCount).toBeGreaterThanOrEqual(1);
    // Format-E serializes the root node uid somewhere in the output
    expect(formatE).toContain('MOD-kernel');
  });

  it('(b) graph_impact slice is STRICTLY SMALLER than the full graph (no full dump)', async () => {
    const fullGraph = harness.getGraph();
    const fullNodeCount = fullGraph.nodes.length;

    const registry = bindToolsToHarness({ harness });
    const { nodeCount, edgeCount } = await registry['graph_impact'].handler({
      id: 'MOD-kernel',
      depth: 1,
    });

    // a depth-1 subgraph of MOD-harness must be smaller
    expect(nodeCount).toBeLessThan(fullNodeCount);
    // Edge count must also be less than the full graph
    expect(edgeCount).toBeLessThan(fullGraph.edges.length);
  });

  it('(c) graph_impact depth=2 returns >= nodes than depth=1', async () => {
    const registry = bindToolsToHarness({ harness });
    const { nodeCount: nc1 } = await registry['graph_impact'].handler({ id: 'MOD-kernel', depth: 1 });
    const { nodeCount: nc2 } = await registry['graph_impact'].handler({ id: 'MOD-kernel', depth: 2 });

    // Deeper traversal must not shrink the subgraph
    expect(nc2).toBeGreaterThanOrEqual(nc1);
  });

  it('(d) Format-E slice is valid non-empty text', async () => {
    const registry = bindToolsToHarness({ harness });
    const { formatE } = await registry['graph_impact'].handler({ id: 'MOD-kernel', depth: 1 });

    expect(typeof formatE).toBe('string');
    expect(formatE.length).toBeGreaterThan(0);
    // Must contain the standard Format-E node section header
    expect(formatE).toContain('## Nodes');
  });

  it('graph_expand deepens on-demand from a known node', async () => {
    const registry = bindToolsToHarness({ harness });

    // Depth 1 expansion
    const { nodeCount: nc1 } = await registry['graph_expand'].handler({
      handle: 'MOD-kernel',
      branch: 'all',
      depth: 1,
    });

    // Depth 2 expansion — must be >= depth 1
    const { nodeCount: nc2, formatE } = await registry['graph_expand'].handler({
      handle: 'MOD-kernel',
      branch: 'all',
      depth: 2,
    });

    expect(nc2).toBeGreaterThanOrEqual(nc1);
    expect(formatE).toContain('MOD-kernel');
  });

  it('graph_elements returns a filtered subset, not the full graph', async () => {
    const registry = bindToolsToHarness({ harness });

    const { nodes, total } = mitFeld(
      await registry['graph_elements'].handler({
        type: 'REQ',
        limit: 100,
      }),
      'nodes',
    );

    // Must return only REQ nodes
    expect(nodes.every((n: { type: string }) => n.type === 'REQ')).toBe(true);
    // And must be a subset of the full graph (count derived live, not hardcoded)
    expect(total).toBeLessThan(harness.getGraph().nodes.length);
    expect(total).toBeGreaterThan(0);
  });
});

/**
 * Direction-precision fixture (CR-GC-126, seit CR-GC-365 über die GETEILTE Funktion
 * `impactSlice` aus graph-api-core — knotengleich zur früheren Kuzu-Query
 * `(m)-[*1..d]->(root)`). Seeds a tiny graph on disk Kuzu:
 *   TEST-A   -verify->   REQ-A    (dependent of REQ-A, incoming)
 *   MOD-A    -satisfy->  REQ-A    (dependent of REQ-A, incoming)
 *   REQ-A    -compose->  REQ-DEP (pure OUTGOING dependency of REQ-A — NOT impacted)
 *   TEST-B   -verify->   REQ-B    (unrelated component)
 *   FUNC-FAR -allocate-> MOD-A    (2 hops from REQ-A — the depth-1 BLACKBOX ring, §8)
 * Asserts graph_impact(REQ-A) opens EXACTLY {REQ-A(seed), TEST-A, MOD-A}(whitebox),
 * materializes FUNC-FAR as blackbox frontier (identity only), and excludes the
 * outgoing dependency (REQ-DEP) and the unrelated component (REQ-B, TEST-B).
 */
describe('TEST-impact-subgraph: graph_impact direction = dependents/incoming (CR-GC-126)', () => {
  let tmp: string;
  let harness: GraphCodeHarness;

  const fixture = {
    elements: [
      { id: 'REQ-A', type: 'REQ', name: 'Req A', description: 'root under test' },
      { id: 'TEST-A', type: 'TEST', name: 'Test A', description: 'verifies REQ-A' },
      { id: 'MOD-A', type: 'MOD', name: 'Mod A', description: 'satisfies REQ-A' },
      { id: 'REQ-DEP', type: 'REQ', name: 'Req Dep', description: 'pure outgoing dependency of REQ-A' },
      { id: 'REQ-B', type: 'REQ', name: 'Req B', description: 'unrelated component' },
      { id: 'TEST-B', type: 'TEST', name: 'Test B', description: 'verifies REQ-B' },
      { id: 'FUNC-FAR', type: 'FUNC', name: 'Func Far', description: 'ring secret — must stay closed' },
    ],
    traces: [
      { source: 'TEST-A', target: 'REQ-A', type: 'verify' }, // incoming dependent
      { source: 'MOD-A', target: 'REQ-A', type: 'satisfy' }, // incoming dependent
      { source: 'REQ-A', target: 'REQ-DEP', type: 'compose' }, // OUTGOING dependency (sub-requirement)
      { source: 'TEST-B', target: 'REQ-B', type: 'verify' }, // unrelated
      { source: 'FUNC-FAR', target: 'MOD-A', type: 'allocate' }, // 2 hops → blackbox ring at depth 1
    ],
  };

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-impact-dir-'));
    const kuzuPath = join(tmp, 'kuzu');
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: kuzuPath });
    harness = new GraphCodeHarness({ config: makeConfig(tmp), storage });
    await harness.initialize();
    // Bootstrap import (not a gated mutate) — seeds the disk Kuzu store directly.
    await harness.importGraph(fixture);
  });

  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  function uidsFromFormatE(formatE: string): Set<string> {
    // Format-E lists each node uid; recover the set by membership probing the fixture uids.
    const all = fixture.elements.map((e) => e.id);
    return new Set(all.filter((uid) => formatE.includes(uid)));
  }

  it('graph_impact(REQ-A) opens EXACTLY the dependent set {REQ-A, TEST-A, MOD-A} (incoming) — roles from the slice', async () => {
    const registry = bindToolsToHarness({ harness });
    const { rootId, nodeCount, roles, formatE } = await registry['graph_impact'].handler({ id: 'REQ-A', depth: 1 });

    expect(rootId).toBe('REQ-A');
    // Exact set + direction: root + its incoming dependents only, plus the
    // materialized blackbox frontier (§8) — roles come from the SHARED slice.
    expect(roles).toEqual({
      'REQ-A': 'seed',
      'TEST-A': 'whitebox',
      'MOD-A': 'whitebox',
      'FUNC-FAR': 'blackbox',
    });
    expect(nodeCount).toBe(4);
    // The open (Format-E) part still carries the dependents in full …
    expect(uidsFromFormatE(formatE).has('TEST-A')).toBe(true);
    expect(uidsFromFormatE(formatE).has('MOD-A')).toBe(true);
  });

  it('graph_impact materializes the depth+1 frontier as blackbox: identity + contract, NO description (§8)', async () => {
    const registry = bindToolsToHarness({ harness });
    const { formatE } = await registry['graph_impact'].handler({ id: 'REQ-A', depth: 1 });

    // Identity line present in the Blackbox section …
    expect(formatE).toContain('## Blackbox');
    expect(formatE).toContain('FUNC-FAR · FUNC · Func Far');
    // … but the description stays closed — the cut is in the artifact.
    expect(formatE).not.toContain('ring secret');
  });

  it('a deeper slice (same function) opens the former ring as whitebox', async () => {
    const registry = bindToolsToHarness({ harness });
    const { roles, formatE } = await registry['graph_impact'].handler({ id: 'REQ-A', depth: 2 });

    expect(roles['FUNC-FAR']).toBe('whitebox');
    expect(formatE).toContain('ring secret'); // description now open
  });

  it('graph_impact(REQ-A) EXCLUDES the pure outgoing dependency (REQ-DEP)', async () => {
    const registry = bindToolsToHarness({ harness });
    const { formatE } = await registry['graph_impact'].handler({ id: 'REQ-A', depth: 1 });
    expect(uidsFromFormatE(formatE).has('REQ-DEP')).toBe(false);
  });

  it('graph_impact(REQ-A) EXCLUDES the unrelated component (REQ-B, TEST-B)', async () => {
    const registry = bindToolsToHarness({ harness });
    const { formatE } = await registry['graph_impact'].handler({ id: 'REQ-A', depth: 1 });
    const present = uidsFromFormatE(formatE);
    expect(present.has('REQ-B')).toBe(false);
    expect(present.has('TEST-B')).toBe(false);
  });

  it('graph_expand(REQ-A, branch=callers) = incoming dependents only (matches impact direction)', async () => {
    const registry = bindToolsToHarness({ harness });
    const { formatE } = await registry['graph_expand'].handler({ handle: 'REQ-A', branch: 'callers', depth: 1 });
    const present = uidsFromFormatE(formatE);
    expect(present).toEqual(new Set(['REQ-A', 'TEST-A', 'MOD-A']));
    expect(present.has('REQ-DEP')).toBe(false);
  });

  it('graph_expand(REQ-A, branch=all) includes BOTH dependents and the outgoing dependency', async () => {
    const registry = bindToolsToHarness({ harness });
    const { formatE } = await registry['graph_expand'].handler({ handle: 'REQ-A', branch: 'all', depth: 1 });
    const present = uidsFromFormatE(formatE);
    // both-direction: dependents (in) + dependency (out)
    expect(present.has('TEST-A')).toBe(true);
    expect(present.has('MOD-A')).toBe(true);
    expect(present.has('REQ-DEP')).toBe(true);
    // still excludes the unrelated component
    expect(present.has('REQ-B')).toBe(false);
  });

  it('rules_get_violations (scope all) returns an array of violations (read-only, no mutation)', async () => {
    // Am kleinen Graphen: der Gegenstand ist, dass der Aufruf liest und nicht schreibt, nicht das lebende Modell.
    const registry = bindToolsToHarness({ harness });
    const before = harness.getGraph().nodes.length;

    const { violations } = await registry['rules_get_violations'].handler({ scope: 'all' });

    expect(violations.length).toBeGreaterThan(0);
    // Evaluate must not mutate the graph
    expect(harness.getGraph().nodes.length).toBe(before);
  });
});
