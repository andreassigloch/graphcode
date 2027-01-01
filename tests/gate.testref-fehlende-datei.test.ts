/**
 * TEST-gate-testref-fehlende-datei (CR-GC-1194, Satz 1) — das Gate urteilt nur ueber das, was
 * der Zug NEU bindet: ein neu gebundener testRef auf eine fehlende Datei wird abgelehnt, ein
 * Alteintrag auf eine fehlende Datei bleibt unberuehrt.
 *
 * Echter Kuzu im mkdtemp, echtes Gate — keine Mocks.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import type { HarnessConfig, MutateCommand } from '@sigloch/contracts/harness';

const ref = (file: string) => ({ file, tool: 'vitest' });
const aendere = (uid: string, testRefs: unknown[], name = 't'): MutateCommand => ({
  op: 'update-node',
  node: { uid, name, attributes: { testRefs } },
});
const lege = (uid: string, testRefs: unknown[]): MutateCommand => ({
  op: 'add-node',
  node: { uid, type: 'TEST', name: 't', description: '', attributes: { testRefs } },
});
const ALT = {
  elements: [{ id: 'TEST-alt', type: 'TEST', name: 'alt', description: '', testRefs: [ref('tests/fehlt.test.ts')] }],
  traces: [],
};

describe('TEST-gate-testref-fehlende-datei (CR-GC-1194)', () => {
  let root: string;
  let harness: GraphCodeHarness;

  const baue = async (repoRoot: string, storeRoot: string): Promise<GraphCodeHarness> => {
    mkdirSync(join(storeRoot, '.graphcode'), { recursive: true });
    const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(storeRoot, '.graphcode/kuzu') });
    const config: HarnessConfig = { repoRoot, scope: { workspaceId: 'ws', systemId: 'svc' }, consumerType: 'agent', preCommitTimeout: 5000 };
    const h = new GraphCodeHarness({ config, storage, lockDir: join(storeRoot, '.graphcode') });
    await h.initialize();
    return h;
  };

  beforeEach(async () => {
    root = mkdtempSync(join(tmpdir(), 'graphcode-testref-'));
    mkdirSync(join(root, 'tests'), { recursive: true });
    writeFileSync(join(root, 'tests/da.test.ts'), "it('a', () => {});\n");
    harness = await baue(root, root);
  });

  afterEach(async () => {
    await harness.close();
    rmSync(root, { recursive: true, force: true });
  });

  it('neuer TEST mit testRef auf fehlende Datei: block, nennt TEST und Pfad, nichts angewandt', async () => {
    const r = await harness.mutate({ commands: [lege('TEST-x', [ref('tests/fehlt.test.ts')])] });
    expect(r.success).toBe(false);
    expect(r.tier).toBe('block');
    const v = r.violations.find((x) => x.ruleId === 'STRUCT');
    expect(v?.severity).toBe('error');
    expect(v?.message).toContain('TEST-x');
    expect(v?.message).toContain('tests/fehlt.test.ts');
    expect(harness.getGraph().nodes.some((n) => n.uid === 'TEST-x')).toBe(false);
  });

  it('derselbe Zug als dryRun: gleiches Urteil', async () => {
    const r = await harness.mutate({ commands: [lege('TEST-x', [ref('tests/fehlt.test.ts')])], dryRun: true });
    expect(r.success).toBe(false);
    expect(r.violations.some((x) => x.ruleId === 'STRUCT' && x.message.includes('tests/fehlt.test.ts'))).toBe(true);
  });

  it('Alteintrag vorhanden, zweiter neuer Eintrag auf fehlende Datei: block', async () => {
    expect((await harness.mutate({ commands: [lege('TEST-x', [ref('tests/da.test.ts')])] })).success).toBe(true);
    const r = await harness.mutate({ commands: [aendere('TEST-x', [ref('tests/da.test.ts'), ref('tests/fehlt.test.ts')])] });
    expect(r.success).toBe(false);
    expect(r.violations.some((x) => x.ruleId === 'STRUCT' && x.message.includes('tests/fehlt.test.ts'))).toBe(true);
  });

  it('ein Verzeichnis statt einer Datei zaehlt als fehlend', async () => {
    const r = await harness.mutate({ commands: [lege('TEST-x', [ref('tests')])] });
    expect(r.success).toBe(false);
  });

  it('Alteintrag auf fehlende Datei + nur Namensaenderung: angewandt, keine Ablehnung', async () => {
    await harness.importGraph(ALT);
    const r = await harness.mutate({ commands: [aendere('TEST-alt', [ref('tests/fehlt.test.ts')], 'neuer Name')] });
    expect(r.success).toBe(true);
    expect(r.violations.some((x) => x.ruleId === 'STRUCT')).toBe(false);
  });

  it('Alteintrag + neue vorhandene Datei: angewandt', async () => {
    await harness.importGraph(ALT);
    const r = await harness.mutate({ commands: [aendere('TEST-alt', [ref('tests/fehlt.test.ts'), ref('tests/da.test.ts')])] });
    expect(r.success).toBe(true);
  });

  it('tool manuell ist ausgenommen', async () => {
    const r = await harness.mutate({ commands: [lege('TEST-m', [{ file: 'docs/protokoll.md', tool: 'manuell' }])] });
    expect(r.success).toBe(true);
  });

  it('Repo-Verzeichnis fehlt: nicht abgelehnt, Warnung "nicht geprüft" in den Befunden', async () => {
    const store = mkdtempSync(join(tmpdir(), 'graphcode-testref-store-'));
    const weg = join(store, 'gibt-es-nicht');
    const h = await baue(weg, store);
    rmSync(weg, { recursive: true, force: true }); // das Repo-Verzeichnis verschwindet nach dem Start
    try {
      const r = await h.mutate({ commands: [lege('TEST-x', [ref('tests/fehlt.test.ts')])] });
      expect(r.success).toBe(true);
      const w = r.violations.find((x) => x.severity === 'warning' && x.message.includes('nicht geprüft'));
      expect(w).toBeDefined();
      expect(w?.message).toContain('TEST-x');
    } finally {
      await h.close();
      rmSync(store, { recursive: true, force: true });
    }
  });
});
