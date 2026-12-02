/**
 * CR-GC-1053 — rules_evaluate und rules_get_violations trennen abgenommene Befunde: je Befund markiert
 * (`accepted: true`), getrennt gezaehlt (`open` / `accepted`), in der Gruppe als `acceptedCount`.
 * Abgenommen = Regel abnehmbar UND beim Traeger in `acceptedFindings`. Echte Kuzu-Platte, keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { TASK_ENTRY } from '@sigloch/contracts/se';
import type { HarnessConfig } from '@sigloch/contracts/harness';

const EINTRITT = TASK_ENTRY.plan!; // AF-05: abnehmbar, feuert im Entwurf ohne Auftrag am SYS

// SYS nimmt AF-05 ab. REQ-uncovered fuehrt R-01 (nicht abnehmbar) trotzdem in acceptedFindings.
const FIXTURE = {
  elements: [
    { id: 'SYS-x', type: 'SYS', name: 'Sys', description: 'Das System', attributes: { acceptedFindings: [{ ruleId: EINTRITT, reason: 'kein Bau beauftragt' }] } },
    { id: 'FUNC-ungebaut', type: 'FUNC', name: 'Ungebaut', description: 'noch ohne Bindung' },
    { id: 'REQ-uncovered', type: 'REQ', name: 'Uncovered', description: 'braucht einen Test', attributes: { acceptedFindings: [{ ruleId: 'R-01', reason: 'versucht' }] } },
  ],
  traces: [
    { source: 'SYS-x', target: 'REQ-uncovered', type: 'compose' },
    { source: 'FUNC-ungebaut', target: 'REQ-uncovered', type: 'satisfy' },
  ],
};

describe('CR-GC-1053: abgenommene Befunde getrennt in der Antwort', () => {
  let tmp: string;
  let harness: GraphCodeHarness;
  let tools: ReturnType<typeof bindToolsToHarness>;

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-abgenommen-'));
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    const config: HarnessConfig = { repoRoot: tmp, scope: { workspaceId: 'test-ws', systemId: 'graphcode' }, consumerType: 'system', preCommitTimeout: 5000 };
    harness = new GraphCodeHarness(config, storage);
    await harness.initialize();
    await harness.importGraph(FIXTURE);
    tools = bindToolsToHarness(harness);
  });
  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  const tool = (name: 'rules_evaluate' | 'rules_get_violations') => tools[name];

  for (const name of ['rules_evaluate', 'rules_get_violations'] as const) {
    it(`${name} full: abnehmbarer abgenommener Befund markiert, nicht abnehmbarer bleibt offen`, async () => {
      const r = (await tool(name).handler({ detail: 'full' })) as { violations: Array<{ ruleId: string; accepted?: true }>; open: number; accepted: number };
      const af = r.violations.filter((v) => v.ruleId === EINTRITT);
      expect(af.length).toBeGreaterThan(0);
      expect(af.every((v) => v.accepted === true)).toBe(true);
      const r01 = r.violations.filter((v) => v.ruleId === 'R-01');
      expect(r01.length).toBeGreaterThan(0);
      expect(r01.every((v) => v.accepted === undefined)).toBe(true);
      expect(r.accepted).toBe(af.length);
      expect(r.open + r.accepted).toBe(r.violations.length);
    });

    it(`${name} summary und grouped tragen dieselbe Trennung`, async () => {
      const s = (await tool(name).handler({ detail: 'summary' })) as { violations: Array<{ ruleId: string; accepted?: true }>; accepted: number };
      expect(s.violations.filter((v) => v.accepted).map((v) => v.ruleId)).toEqual(Array(s.accepted).fill(EINTRITT));
      const g = (await tool(name).handler({ detail: 'grouped' })) as { violations: Array<{ ruleId: string; count: number; acceptedCount?: number }> };
      expect(g.violations.find((x) => x.ruleId === EINTRITT)!.acceptedCount).toBe(s.accepted);
      expect(g.violations.find((x) => x.ruleId === 'R-01')!.acceptedCount).toBeUndefined();
    });
  }
});
