/**
 * CR-GC-1045 — der Steuerwert bleibt, wenn die Anzeige der sechs Architekturwerte (R6) geht.
 *
 * `steerAdvisory` (Chebyshev-Score vor/nach, worstAt, removesElements) eines Probelaufs am
 * eingefrorenen Selbstmodell (tests/fixtures/perf-basis.graph.json) steht als Festwert hier. Er wurde
 * VOR der Entfernung von fitAdvisory/delta am alten Code gemessen. Jede Zeile ist ein Vorschlag aus
 * graph_suggest (k: 5) mit seinem Probelauf-Urteil.
 *
 * Positivkontrolle: derselbe Vergleich schlägt bei einem verschobenen Wert fehl.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { mkdtempSync, rmSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { makeSteeringConfig } from './fixtures/steering-graphs.js';
import type { GraphSuggestResult } from '../src/loop/suggest.js';

/**
 * Vor der Entfernung am alten Code gemessen; neu verankert 2026-12-12 (CR-GC-1124): Seit CR-SM-520 zaehlen
 * Datenformate an Fluessen zu Akteuren zum Rand (BW-02, R-04), der Start-Steuerwert stieg von 3,75 auf 5,75.
 */
const STEUERWERT_VOR_UMBAU: string[] = [
  'BW-02|FUNC-block-abfrage|{"rules":["RD-04","BW-02","R-04","CR-01","MT-02"],"before":5.7514470899470895,"after":5.50143253968254,"improvement":0.25001455026454966,"worstAt":{"ruleId":"BW-02","elementId":"FUNC-block-grounding"},"removesElements":false}',
  'CR-01|MOD-agent-surface|{"rules":["RD-04","BW-02","R-04","CR-01","MT-02"],"before":5.7514470899470895,"after":5.751417328042328,"improvement":0.000029761904761116398,"worstAt":{"ruleId":"BW-02","elementId":"FUNC-block-grounding"},"removesElements":false}',
  'R-04|MOD-agent-surface|{"rules":["RD-04","BW-02","R-04","CR-01","MT-02"],"before":5.7514470899470895,"after":5.751417328042328,"improvement":0.000029761904761116398,"worstAt":{"ruleId":"BW-02","elementId":"FUNC-block-grounding"},"removesElements":false}',
  'IO-01|FUNC-mutate|-',
  'CR-R01|CR-GC-540|{"rules":["RD-04","BW-02","R-04","CR-01","MT-02"],"before":5.7514470899470895,"after":5.7514470899470895,"improvement":0,"worstAt":{"ruleId":"BW-02","elementId":"FUNC-block-grounding"},"removesElements":false}',
];

async function messe(): Promise<string[]> {
  const tmp = mkdtempSync(join(tmpdir(), 'graphcode-steuerwert-'));
  const harness = new GraphCodeHarness({ config: makeSteeringConfig(tmp), storage: new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') }) });
  try {
    await harness.initialize();
    await harness.importGraph(JSON.parse(readFileSync(join(process.cwd(), 'tests/fixtures/perf-basis.graph.json'), 'utf8')));
    const res = (await bindToolsToHarness({ harness }).graph_suggest.handler({ k: 5 })) as GraphSuggestResult;
    return res.suggestions.map((s) => `${s.ruleId}|${s.elementId}|${s.verdict?.steer ? JSON.stringify(s.verdict.steer) : '-'}`);
  } finally {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  }
}

describe('CR-GC-1045 Steuerwert unverändert', () => {
  it('steerAdvisory je Vorschlag gleich dem Stand vor der Entfernung', async () => {
    const zeilen = await messe();
    expect(zeilen.length).toBeGreaterThan(0);
    expect(zeilen).toEqual(STEUERWERT_VOR_UMBAU);
  }, 120000);

  it('Positivkontrolle: ein verschobener Wert fällt auf', async () => {
    const zeilen = await messe();
    expect(zeilen.map((z) => z.replace(/"after":/, '"after":9'))).not.toEqual(zeilen);
  }, 120000);
});
