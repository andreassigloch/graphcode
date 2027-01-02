/**
 * TEST-realref-materialize (CR-GC-1190, loest BOK-CR-026 §6b ab) — graph_export legt auch fuer eine
 * SCHEMA-Bindung keine Datei an.
 *
 * Bis CR-GC-1190 schrieb der Export fuer jede gebundene SCHEMA ohne Datei einen `z.unknown()`-Stub.
 * Der verdeckte die fehlende Datei wie der TEST-Platzhalter: RC-03/RC-04 sahen einen Export, wo
 * keiner geschrieben war. Jetzt gilt: (a) die Datei hinter einer realRef-Bindung bleibt fehlen, die
 * Antwort traegt kein `stubs`; (b) eine vorhandene Schemadatei bleibt unberuehrt, ein `external`
 * SCHEMA und das Altattribut `concept` aendern nichts; (c) R-26 meldet nur die ungebundenen.
 *
 * Real disk Kuzu (tmp dir, never :memory:). repoRoot is the tmp dir. No mocks.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, rmSync, existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import type { HarnessConfig } from '@sigloch/contracts/harness';

function makeConfig(repoRoot: string): HarnessConfig {
  return { repoRoot, scope: { workspaceId: 'test-ws', systemId: 'graphcode' }, consumerType: 'system', preCommitTimeout: 5000 };
}

describe('TEST-realref-materialize: graph_export legt fuer eine SCHEMA-Bindung auf eine fehlende Datei nichts an (CR-GC-1190)', () => {
  let tmp: string;
  let harness: GraphCodeHarness;
  let registry: ReturnType<typeof bindToolsToHarness>;

  const BOUND_MISSING = 'src/schemas/_generated-order.ts'; // file does NOT exist → materialize
  const BOUND_EXISTING = 'src/schemas/_already-real.ts'; // file exists → never overwrite
  const BOUND_ALT = 'src/schemas/_generated-alt.ts'; // Alt-Graph: bound AND still carrying `concept: true`
  const SENTINEL = '// REAL SCHEMA — must not be overwritten\n';

  const fixture = {
    elements: [
      {
        id: 'SCHEMA-bound', type: 'SCHEMA', name: 'Order Request', description: 'bound, not yet written',
        realRef: { file: BOUND_MISSING, symbol: 'OrderRequestSchema' },
      },
      {
        id: 'SCHEMA-existing', type: 'SCHEMA', name: 'Existing', description: 'already implemented',
        realRef: { file: BOUND_EXISTING, symbol: 'ExistingSchema' },
      },
      // Alt-Graph: `concept: true` — ohne Bindung schlicht ungebunden, mit Bindung materialisiert.
      { id: 'SCHEMA-alt-unbound', type: 'SCHEMA', name: 'AltUnbound', description: 'no Zod export yet', concept: true },
      {
        id: 'SCHEMA-alt-bound', type: 'SCHEMA', name: 'AltBound', description: 'bound, attribute left over', concept: true,
        realRef: { file: BOUND_ALT, symbol: 'AltBoundSchema' },
      },
      { id: 'SCHEMA-external-bound', type: 'SCHEMA', name: 'ExternalBound', description: 'foreign contract, bound', external: true, realRef: { file: 'src/schemas/_external.ts', symbol: 'Foreign' } },
      { id: 'SCHEMA-external', type: 'SCHEMA', name: 'External', description: 'foreign contract', external: true },
      { id: 'SCHEMA-unbound', type: 'SCHEMA', name: 'Unbound', description: 'no realRef at all — R-26 surfaces it' },
    ],
    traces: [],
  };

  beforeEach(async () => {
    tmp = mkdtempSync(join(tmpdir(), 'graphcode-realref-'));
    // A pre-existing real schema file the export must NOT clobber.
    mkdirSync(join(tmp, 'src', 'schemas'), { recursive: true });
    writeFileSync(join(tmp, BOUND_EXISTING), SENTINEL);
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
    harness = new GraphCodeHarness({ config: makeConfig(tmp), storage });
    await harness.initialize();
    await harness.importGraph(fixture);
    registry = bindToolsToHarness({ harness });
  });

  afterEach(async () => {
    await harness.close();
    rmSync(tmp, { recursive: true, force: true });
  });

  it('(a) legt fuer die fehlende realRef-Datei nichts an, und die Antwort traegt kein `stubs`', async () => {
    const res = await registry['graph_export'].handler({ force: false });

    expect(res).not.toHaveProperty('stubs');
    expect(existsSync(join(tmp, BOUND_MISSING))).toBe(false);
    expect(existsSync(join(tmp, BOUND_ALT))).toBe(false);
    // Die Bindung bleibt stehen: der Export aendert das Modell nicht.
    const node = harness.getGraph().nodes.find((n) => n.uid === 'SCHEMA-bound')!;
    expect(node.attributes.realRef).toEqual({ file: BOUND_MISSING, symbol: 'OrderRequestSchema' });
  });

  it('(b) laesst eine vorhandene Schemadatei unberuehrt, (c) R-26 meldet nur die ungebundenen', async () => {
    await registry['graph_export'].handler({ force: false });

    expect(readFileSync(join(tmp, BOUND_EXISTING), 'utf8')).toBe(SENTINEL);
    expect(existsSync(join(tmp, 'src/schemas/_external.ts'))).toBe(false);
    // R-26 reports exactly the unbound ones — with or without the retired attribute.
    const r26 = harness.evaluateRules().filter((v) => v.ruleId === 'R-26').map((v) => v.elementId).sort();
    expect(r26).toEqual(['SCHEMA-alt-unbound', 'SCHEMA-unbound']);
  });
});
