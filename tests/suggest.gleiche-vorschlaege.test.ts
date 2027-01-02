/**
 * CR-GC-1044 — graph_suggest liefert nach dem Umbau dieselben Vorschläge in derselben Reihenfolge.
 *
 * Der Umbau rechnet den Stand vor dem Zug (Regelbasis des Gates und Steuerwert davor) einmal
 * je Aufruf statt einmal je Kandidat. Zwei Prüfungen halten das Ergebnis fest:
 *
 *   1. REIHENFOLGE — die Liste (Regel, Element, Edit) steht als Festwert hier. Er wurde vor dem
 *      Umbau am alten Code gemessen und gilt nur für DIVERGENCE_FIXTURE, nicht für das Repo-Modell.
 *   2. URTEIL — je Vorschlag mit Edit ist `verdict` gleich dem Urteil, das der unveränderte Weg
 *      von graph_mutate (`mutateWithStates` mit dryRun, dann `zugBericht`) für denselben Edit liefert.
 *
 * Positivkontrolle: dieselben Prüfungen auf einer vertauschten Reihenfolge schlagen fehl.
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
import { zugBericht } from '../src/kernel/measure/zug-bericht.js';
import { makeSteeringConfig } from './fixtures/steering-graphs.js';
import { DIVERGENCE_FIXTURE } from './fixtures/divergence-graph.js';
import { batchFor, type GraphSuggestResult } from '../src/loop/suggest.js';

/** Vor dem Umbau am alten Code gemessen (k: 20). */
const REIHENFOLGE_VOR_UMBAU: string[] = [
  'RD-04|SYS-triage|add-node:FUNC-triage-ebene-compose->FUNC-archive|true',
  'R-23|MOD-retention|add-trace:FUNC-notify-allocate->MOD-retention|true',
  'FC-04|FCHAIN-review|-|false',
  'R-02|FUNC-archive|add-trace:FUNC-archive-satisfy->REQ-classify|true',
  'R-18|FLOW-clean|add-trace:FLOW-clean-relation->SCHEMA-clean|true',
  'R-21|FCHAIN-submit|-|false',
  'R-22|FUNC-archive|add-trace:FUNC-archive-allocate->MOD-delivery|true',
  'R-30|FUNC-archive|add-trace:FCHAIN-review-compose->FUNC-archive|true',
  'R-31|FUNC-archive|-|false',
  'R-32|SCHEMA-clean|add-node:TEST-clean-contract-verify->SCHEMA-clean|true',
  'SC-02|SCHEMA-clean|-|false',
];

const zeile = (s: GraphSuggestResult['suggestions'][number]) =>
  `${s.ruleId}|${s.elementId}|${s.edit ? `${s.edit.op}:${s.edit.source}-${s.edit.type}->${s.edit.target}` : '-'}|${s.applicable}`;

async function mitRig<T>(fn: (h: GraphCodeHarness, res: GraphSuggestResult) => Promise<T>): Promise<T> {
  const tmp = mkdtempSync(join(tmpdir(), 'graphcode-suggest-gleich-'));
  const harness = new GraphCodeHarness({ config: makeSteeringConfig(tmp), storage: new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') }) });
  try {
    await harness.initialize();
    await harness.importGraph(DIVERGENCE_FIXTURE);
    const res = (await bindToolsToHarness({ harness }).graph_suggest.handler({ k: 20 })) as GraphSuggestResult;
    return await fn(harness, res);
  } finally {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  }
}

describe('CR-GC-1044 graph_suggest: gleiche Vorschläge, gleiche Reihenfolge', () => {
  it('Reihenfolge und Anwendbarkeit gleich dem Stand vor dem Umbau', async () => {
    const zeilen = await mitRig(async (_h, res) => res.suggestions.map(zeile));
    expect(zeilen.length).toBeGreaterThan(1);
    expect(zeilen).toEqual(REIHENFOLGE_VOR_UMBAU);
  });

  it('Urteil je Edit gleich dem Urteil des Einzelzugs über graph_mutate-Weg', async () => {
    await mitRig(async (h, res) => {
      const mitEdit = res.suggestions.filter((s) => s.edit);
      expect(mitEdit.length).toBeGreaterThan(0);
      for (const s of mitEdit) {
        const { result: r, states } = await h.mutateWithStates({ commands: batchFor({ edit: s.edit! }), dryRun: true });
        const bericht = states ? zugBericht({ ...states, policy: h.getMetricPolicy(), probe: true }) : {};
        await h.loadGraph();
        expect(s.verdict).toEqual({
          tier: r.tier,
          success: r.success,
          violations: r.violations.map((v) => ({ ruleId: v.ruleId, severity: v.severity, message: v.message })),
          steer: 'steerAdvisory' in bericht ? bericht.steerAdvisory : undefined,
        });
      }
    });
  });

  it('Positivkontrolle: eine vertauschte Reihenfolge fällt auf', async () => {
    const zeilen = await mitRig(async (_h, res) => res.suggestions.map(zeile));
    expect([...zeilen].reverse()).not.toEqual(REIHENFOLGE_VOR_UMBAU);
  });
});
