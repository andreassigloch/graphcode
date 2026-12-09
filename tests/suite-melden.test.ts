/**
 * TEST-volle-suite-meldet-zurueck (CR-GC-1121) — `npm run test:melden` fährt die volle Suite und
 * meldet ihren Bericht über `meldeZurueck` an `graph_test_ingest`.
 *
 * Der Bericht der vollen Suite (3,2 MB) passt nicht als Parameter in einen Agentenaufruf. Der Befehl
 * liest ihn selbst und schickt ihn über denselben MCP-stdio-Weg wie `verify:code` — kein zweiter
 * Schreibweg. Hier läuft er gegen ein Wegwerf-Repo mit echtem vitest-Lauf (eine grüne, eine rote
 * Datei, eine ohne TEST-Knoten) und einem echten Host auf einem Store auf Platte. Keine Mocks.
 * Setzt einen Build voraus (`dist/`).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, readFileSync, rmSync, symlinkSync, writeFileSync, realpathSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { meldeVolleSuite, suiteZeile } from '../scripts/suite-melden.mjs';
import { helpEntry } from '../src/projections/help.js';

const ROOT = join(__dirname, '..');

const SNAPSHOT = {
  elements: [
    { id: 'SYS-m', type: 'SYS', name: 'System', description: 'System.' },
    { id: 'REQ-a', type: 'REQ', name: 'Req a', description: 'Req a.', kinds: ['functional'] },
    { id: 'REQ-b', type: 'REQ', name: 'Req b', description: 'Req b.', kinds: ['functional'] },
    { id: 'TEST-a', type: 'TEST', name: 'Test a', description: 'Test a.', testRefs: [{ file: 'tests/a.test.ts', tool: 'vitest' }] },
    { id: 'TEST-b', type: 'TEST', name: 'Test b', description: 'Test b.', testRefs: [{ file: 'tests/b.test.ts', tool: 'vitest' }] },
  ],
  traces: [
    { source: 'SYS-m', target: 'REQ-a', type: 'compose' },
    { source: 'SYS-m', target: 'REQ-b', type: 'compose' },
    { source: 'TEST-a', target: 'REQ-a', type: 'verify' },
    { source: 'TEST-b', target: 'REQ-b', type: 'verify' },
  ],
};

describe('TEST-volle-suite-meldet-zurueck: der Befehl faehrt die Suite und meldet sie (CR-GC-1121)', () => {
  let repoRoot: string;
  const cli = join(ROOT, 'dist', 'cli.js');

  beforeAll(() => {
    repoRoot = realpathSync(mkdtempSync(join(tmpdir(), 'graphcode-suite-melden-')));
    mkdirSync(join(repoRoot, 'docs/graph'), { recursive: true });
    mkdirSync(join(repoRoot, 'tests'));
    writeFileSync(join(repoRoot, 'package.json'), JSON.stringify({ name: 'suite-melden', type: 'module' }));
    writeFileSync(join(repoRoot, 'docs/graph/suite-melden.graph.json'), JSON.stringify({ ...SNAPSHOT, graphVersion: 1 }));
    // Dasselbe vitest wie hier: das Wegwerf-Repo leiht sich node_modules des Repos.
    symlinkSync(join(ROOT, 'node_modules'), join(repoRoot, 'node_modules'), 'dir');
    const datei = (name: string, ok: boolean) =>
      writeFileSync(join(repoRoot, 'tests', name), `import { it, expect } from 'vitest';\nit('x', () => { expect(${ok}).toBe(true); });\n`);
    datei('a.test.ts', true);
    datei('b.test.ts', false);
    datei('c.test.ts', true);
  });

  afterAll(() => {
    rmSync(repoRoot, { recursive: true, force: true });
  });

  it('npm run test:melden startet genau dieses Skript', () => {
    const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8'));
    expect(pkg.scripts['test:melden']).toBe('node scripts/suite-melden.mjs');
  });

  it('schreibt das Ergebnis je gebundener Datei, nennt die ungebundene und den Ausgang der Suite', async () => {
    const res = await meldeVolleSuite({ repoRoot, cli });

    expect(res.urteil).toEqual({ beleg: true, rot: ['tests/b.test.ts'], gesamt: 3 });
    if (res.meldung === null) throw new Error('meldeVolleSuite: keine Meldung trotz Bericht');
    expect(res.meldung.success).toBe(true);
    expect(res.meldung.applied).toBe(2);
    expect(res.meldung.assignments.map((a: { testUid: string; result: string }) => [a.testUid, a.result]).sort()).toEqual([
      ['TEST-a', 'passed'],
      ['TEST-b', 'failed'],
    ]);
    expect(res.meldung.unresolved.map((u: { file: string }) => relative(repoRoot, u.file))).toEqual(['tests/c.test.ts']);
    expect(suiteZeile(res)).toBe('[test:melden] angewandt 2, ungebunden 1, Suite ROT: 1 von 3 Datei(en) rot.');
  }, 120_000);
});

describe('TEST-volle-suite-meldet-zurueck: graph_help kennt graph_test_ingest (CR-GC-1121)', () => {
  it('erklaert die drei Arten und nennt den Befehl fuer die volle Suite', () => {
    const e = helpEntry('graph_test_ingest');
    expect(e?.kind).toBe('tool');
    for (const art of ['`report`', '`results`', '`withdraw`']) expect(e!.se).toContain(art);
    expect(e!.se).toContain('npm run test:melden');
  });
});
