/**
 * CR-GC-1060 — `rules_get_violations({scope})`: `session` (Standard) antwortet ueber die Arbeitsmenge der
 * Sitzung, `all` ueber das ganze Modell und traegt dieselbe Antwort wie `rules_evaluate`
 * (Befunde, skipped, notInGate, open, accepted, importCoverage, callCoverage). Echter Kuzu-Store auf Platte.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { RulesGetViolationsInputSchema } from '../src/projections/report.js';
import { TASK_ENTRY } from '@sigloch/contracts/se';
import type { HarnessConfig, MutateCommand } from '@sigloch/contracts/harness';
import { alsFormatE } from './helpers/format-e.js';

const EINTRITT = TASK_ENTRY.plan!;

const FIXTURE = {
  elements: [
    { id: 'SYS-x', type: 'SYS', name: 'Sys', description: 'Das System', attributes: { acceptedFindings: [{ ruleId: EINTRITT, reason: 'kein Bau beauftragt' }] } },
    { id: 'FUNC-ungebaut', type: 'FUNC', name: 'Ungebaut', description: 'noch ohne Bindung' },
    { id: 'REQ-uncovered', type: 'REQ', name: 'Uncovered', description: 'braucht einen Test' },
  ],
  traces: [
    { source: 'SYS-x', target: 'REQ-uncovered', type: 'compose' },
    { source: 'FUNC-ungebaut', target: 'REQ-uncovered', type: 'satisfy' },
  ],
};

let tmp: string;
let harness: GraphCodeHarness;
let tools: ReturnType<typeof bindToolsToHarness>;

beforeAll(async () => {
  tmp = mkdtempSync(join(tmpdir(), 'graphcode-scope-'));
  const config: HarnessConfig = { repoRoot: tmp, scope: { workspaceId: 'test-ws', systemId: 'graphcode' }, consumerType: 'system', preCommitTimeout: 5000 };
  harness = new GraphCodeHarness(config, new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') }));
  await harness.initialize();
  await harness.importGraph(FIXTURE);
  tools = bindToolsToHarness(harness);
}, 60_000);

afterAll(async () => {
  await harness.close();
  rmSync(tmp, { recursive: true, force: true });
});

const GLEICH = ['violations', 'skipped', 'notInGate', 'open', 'accepted', 'importCoverage', 'callCoverage'] as const;

describe('CR-GC-1060: scope all = rules_evaluate', () => {
  it('vor dem ersten Schreibzug: session und Vorgabe liefern dieselbe Antwort ohne Reichweitenfelder', async () => {
    const vorgabe = await tools.rules_get_violations.handler({ detail: 'summary' });
    const session = await tools.rules_get_violations.handler({ scope: 'session', detail: 'summary' });
    expect(session).toEqual(vorgabe);
    expect('importCoverage' in vorgabe).toBe(false);
    expect('callCoverage' in vorgabe).toBe(false);
  });

  it('der Schreibzug setzt die Arbeitsmenge', async () => {
    const zug: MutateCommand[] = [{ op: 'update-node', node: { uid: 'FUNC-ungebaut', description: 'noch ohne Bindung, geaendert' } }];
    const res = await tools.graph_mutate.handler({ formatE: alsFormatE(zug, harness), consumerId: 'test-1060' });
    expect(res.success, 'der Schreibzug muss angewandt sein, sonst prueft der Test nichts').toBe(true);
  });

  for (const detail of ['full', 'summary', 'grouped'] as const) {
    it(`detail ${detail}: all traegt dieselben Felder wie rules_evaluate`, async () => {
      const all = (await tools.rules_get_violations.handler({ scope: 'all', detail })) as unknown as Record<string, unknown>;
      const ev = (await tools.rules_evaluate.handler({ detail })) as unknown as Record<string, unknown>;
      for (const k of GLEICH) expect(all[k], k).toEqual(ev[k]);
      expect((all.umfang as { art: string }).art).toBe('ganzes-modell');
      expect(all.callCoverage).not.toBeUndefined();
      expect(all.importCoverage).not.toBeUndefined();
    });
  }

  it('session ist nach dem Schreibzug enger als all, ohne importCoverage und callCoverage', async () => {
    const vorgabe = await tools.rules_get_violations.handler({ detail: 'summary' });
    const session = await tools.rules_get_violations.handler({ scope: 'session', detail: 'summary' });
    const all = await tools.rules_get_violations.handler({ scope: 'all', detail: 'summary' });
    expect(session).toEqual(vorgabe);
    expect(session.umfang.art).toBe('arbeitsmenge');
    expect(session.total).toBeLessThan(all.total);
    expect(session.umfang.ausserhalb).toBe(all.total - session.total);
    expect('importCoverage' in session).toBe(false);
    expect('callCoverage' in session).toBe(false);
  });
});

describe('CR-GC-1060: Eingabeschema', () => {
  it('Standard ist session', () => {
    expect(RulesGetViolationsInputSchema.parse({}).scope).toBe('session');
  });
  it('ein ungueltiger scope wird abgelehnt', () => {
    expect(RulesGetViolationsInputSchema.safeParse({ scope: 'model' }).success).toBe(false);
  });
});
