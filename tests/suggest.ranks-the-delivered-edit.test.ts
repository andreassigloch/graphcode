/**
 * CR-GC-431 — the published ranking number must belong to the edit that ships.
 *
 * `graph_suggest` publishes a `score` per suggestion and, where a fix template exists, an `edit` with
 * the gate's own `verdict.steer`. Before CR-GC-431 those two numbers measured DIFFERENT changes:
 * `score` came from se-engine's generic operator probe (`applyRule`), the verdict from the template edit
 * actually handed out. They disagreed up to the SIGN, and the wrong one sat in the prominent field.
 *
 * The CONTRACT, on the CR-GC-430 fixture (real disk Kuzu, real gate): for every applicable suggestion,
 * `score` is exactly the gate's own steer improvement for THAT edit, and nothing non-applicable
 * outranks an applicable suggestion that helps.
 *
 * CR-GC-1045: the second assertion (a greedy driver believing `score` ends where the driver believing the
 * ℝ⁶ projection ends) is gone with the projection: the Δm per suggestion and per verdict no longer exists.
 *
 * Independent of the repo SSOT on purpose: the fixture is written against the loaded
 * `@sigloch/contracts/se`, so grammar drift cannot make this test red or green for the wrong reason.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { makeSteeringConfig } from './fixtures/steering-graphs.js';
import { DIVERGENCE_FIXTURE } from './fixtures/divergence-graph.js';
import type { GraphSuggestResult } from '../src/loop/suggest.js';

/** Numeric slack — a score below this is "flat", not "an improvement". */
const EPS = 1e-9;

describe('CR-GC-431: graph_suggest ranks the edit it delivers, not a generic probe', () => {
  it('score of an applicable suggestion IS the steer improvement of its own edit, and outranks the inapplicable', async () => {
    const tmp = mkdtempSync(join(tmpdir(), 'graphcode-suggest-rank-'));
    // Disk Kuzu, never :memory: — the chain has to survive the real store.
    const harness = new GraphCodeHarness({ config: makeSteeringConfig(tmp), storage: new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') }) });
    try {
      await harness.initialize();
      await harness.importGraph(DIVERGENCE_FIXTURE);
      const res = (await bindToolsToHarness({ harness }).graph_suggest.handler({ k: 20 })) as GraphSuggestResult;

      // Without an applicable suggestion the assertions below are vacuous.
      const applicable = res.suggestions.filter((s) => s.applicable);
      expect(applicable.length, 'fixture yields no applicable suggestion — the test has no subject').toBeGreaterThan(0);

      for (const s of res.suggestions) {
        // Fund-only is visible as such — no consumer has to infer it from a missing `edit`.
        expect(typeof s.applicable, `${s.ruleId} carries no applicable flag`).toBe('boolean');
        expect(s).not.toHaveProperty('delta');
        if (!s.applicable) continue;
        expect(s.edit, `${s.ruleId} is applicable but ships no edit`).toBeDefined();
        expect(s.verdict?.success, `${s.ruleId} is applicable but the gate refused it`).toBe(true);
        expect(Object.keys(s.verdict!).sort()).toEqual(['steer', 'success', 'tier', 'violations']);
        // CR-SM-292: der Chebyshev-Fortschritt DIESES Edits, gemessen vom Gate. Kein zweiter Messpfad.
        expect(s.verdict!.steer, `${s.ruleId} is applicable but carries no steer advisory`).toBeDefined();
        expect(s.score, `${s.ruleId}: published score is not the gate's own steer improvement`).toBe(s.verdict!.steer!.improvement);
      }

      // Nothing that cannot be applied stands above something that can and helps.
      const lastApplicablePositive = res.suggestions.reduce((acc, s, i) => (s.applicable && s.score > EPS ? i : acc), -1);
      const firstInapplicable = res.suggestions.findIndex((s) => !(s.applicable && s.score > EPS));
      if (lastApplicablePositive >= 0 && firstInapplicable >= 0) {
        expect(
          firstInapplicable,
          `an inapplicable suggestion (${res.suggestions[firstInapplicable].ruleId}) ranks above an applicable one with positive score`,
        ).toBeGreaterThan(lastApplicablePositive);
      }
    } finally {
      await harness.close();
      rmSync(tmp, { recursive: true, force: true });
    }
  }, 300_000);
});
