/**
 * CR-GC-1054 — Antwortverträge von graph_help und graph_get_node.
 *
 * Echter Kuzu-Store auf Platte. Die Antwort des Handlers parst gegen das exportierte Schema;
 * eine kaputte Antwort fällt am Schema.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import { GraphHelpAnswerSchema, helpEntry } from '../src/projections/help.js';
import { GraphGetNodeAnswerSchema } from '../src/surface/read.js';
import type { HarnessConfig, MutateCommand } from '@sigloch/contracts/harness';

const SPEC: MutateCommand[] = [
  { op: 'add-node', node: { uid: 'SYS-x', type: 'SYS', name: 'Lonely system', description: 'no compose yet', attributes: {} } },
  {
    op: 'add-node',
    node: {
      uid: 'SCHEMA-lamp-modus', type: 'SCHEMA', name: 'LampModus', description: 'Modi der Lampe',
      attributes: { realRef: { file: 'src/lamp.ts', symbol: 'LampModus', lang: 'ts' } },
    },
  },
];

/** CR-GC-1091: eine Lampe, der das Paar (An, defekt) fehlt — genau eine MA-01. */
const LAMP_TS = `import { z } from 'zod';
export const LampModus = z.enum(['Aus', 'An', 'Fehler']);
export const LampTabelle = {
  kind: 'ModeTable', mode: 'LampModus', start: 'Aus', safe: 'Fehler',
  transitions: [
    { from: 'Aus', event: 'ein', to: 'An' }, { from: 'An', event: 'aus', to: 'Aus' },
    { from: 'Aus', event: 'defekt', to: 'Fehler' },
  ],
  ignored: [{ mode: 'Aus', event: 'aus' }, { mode: 'An', event: 'ein' },
    { mode: 'Fehler', event: 'ein' }, { mode: 'Fehler', event: 'aus' }, { mode: 'Fehler', event: 'defekt' }],
} as const;
`;

describe('CR-GC-1054: Antwortverträge graph_help und graph_get_node', () => {
  let repoRoot: string;
  let harness: GraphCodeHarness;

  beforeEach(async () => {
    repoRoot = mkdtempSync(join(tmpdir(), 'graphcode-answer-'));
    mkdirSync(join(repoRoot, '.graphcode'), { recursive: true });
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(repoRoot, '.graphcode/kuzu') });
    const config: HarnessConfig = {
      repoRoot,
      scope: { workspaceId: 'demo-ws', systemId: 'answer-svc' },
      consumerType: 'agent',
      preCommitTimeout: 5000,
    };
    mkdirSync(join(repoRoot, 'src'), { recursive: true });
    writeFileSync(join(repoRoot, 'src/lamp.ts'), LAMP_TS);
    harness = new GraphCodeHarness({ config, storage });
    await harness.initialize();
    await harness.mutate({ commands: SPEC });
  });

  afterEach(async () => {
    await harness.close();
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('graph_help: jede Art von Token liefert eine Antwort, die das Schema besteht', async () => {
    const tools = bindToolsToHarness({ harness });
    for (const token of ['R-04', 'CDR', 'readiness', 'fmea', 'depends-on', 'coherence', 'REQ', 'satisfy', 'graph_readiness']) {
      const antwort = await tools.graph_help.handler({ token });
      expect(GraphHelpAnswerSchema.safeParse(antwort).success, token).toBe(true);
    }
  });

  it('graph_help: kaputte Antworten fallen am Schema', () => {
    const gut = helpEntry('R-04')!;
    expect(GraphHelpAnswerSchema.safeParse(gut).success).toBe(true);
    const { plain: _plain, ...ohnePlain } = gut;
    expect(GraphHelpAnswerSchema.safeParse(ohnePlain).success, 'plain fehlt').toBe(false);
    expect(GraphHelpAnswerSchema.safeParse({ ...gut, kind: 'unbekannt' }).success, 'kind außerhalb').toBe(false);
    expect(GraphHelpAnswerSchema.safeParse({ ...gut, stage: 'nie' }).success, 'stage weder Zahl noch immer').toBe(false);
    expect(GraphHelpAnswerSchema.safeParse({ ...gut, fremd: 1 }).success, 'fremdes Feld').toBe(false);
  });

  it('graph_get_node: Treffer und Nicht-Treffer bestehen das Schema', async () => {
    const tools = bindToolsToHarness({ harness });
    const treffer = await tools.graph_get_node.handler({ uid: 'SYS-x' });
    expect(GraphGetNodeAnswerSchema.safeParse(treffer).success).toBe(true);
    expect((treffer as { node: { uid: string } }).node.uid).toBe('SYS-x');
    const keiner = await tools.graph_get_node.handler({ uid: 'SYS-gibtesnicht' });
    expect(GraphGetNodeAnswerSchema.safeParse(keiner).success).toBe(true);
    expect((keiner as { node: unknown }).node).toBeNull();
    expect(treffer).not.toHaveProperty('modeMachine');
  });

  it('graph_get_node am SCHEMA mit ModeTable: Automat und MA-Befunde (CR-GC-1091)', async () => {
    const tools = bindToolsToHarness({ harness });
    const antwort = await tools.graph_get_node.handler({ uid: 'SCHEMA-lamp-modus' });
    expect(GraphGetNodeAnswerSchema.safeParse(antwort).success).toBe(true);
    const m = (antwort as { modeMachine: { modes: string[]; table: { start: string }; findings: { ruleId: string; message: string }[] } }).modeMachine;
    expect(m.modes).toEqual(['Aus', 'An', 'Fehler']);
    expect(m.table.start).toBe('Aus');
    expect(m.findings.map((f) => f.ruleId)).toEqual(['MA-01']);
    expect(m.findings[0].message).toContain('An has 1 event(s) without a decision: defekt');
  });

  it('graph_get_node: kaputte Antworten fallen am Schema', () => {
    const node = { uid: 'SYS-x', type: 'SYS', name: 'n', attributes: {} };
    expect(GraphGetNodeAnswerSchema.safeParse({ node, graphVersion: 1 }).success).toBe(true);
    expect(GraphGetNodeAnswerSchema.safeParse({ node, graphVersion: -1 }).success, 'Version negativ').toBe(false);
    expect(GraphGetNodeAnswerSchema.safeParse({ node }).success, 'Version fehlt').toBe(false);
    expect(GraphGetNodeAnswerSchema.safeParse({ node: { uid: 'SYS-x' }, graphVersion: 1 }).success, 'Knoten ohne type').toBe(false);
    expect(GraphGetNodeAnswerSchema.safeParse({ node, graphVersion: 1, fremd: 1 }).success, 'fremdes Feld').toBe(false);
  });
});
