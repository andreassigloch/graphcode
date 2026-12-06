/**
 * TEST render-sysml (CR-GC-1084) — `graphcode render sysml`.
 *
 * Echtes Temp-Repo mit committetem Snapshot, echte Disk-Kuzu ueber `createHarness`, echter Export aus
 * `@sigloch/sysml`. Der Beispielgraph traegt `weight` als Zahl; das Selbstmodell folgt nach der
 * Reparatur der Kanten mit `weight` als Text (Defekt im Format-E-Codec von graph-api-core).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exportiereSysml, importiereSysml } from '@sigloch/sysml';
import { executeRenderSysml, RenderSysmlOptionenSchema, RenderSysmlSummarySchema } from '../src/surface/sysml-verbs.js';
import { BEISPIEL, legeRepoAn } from './fixtures/sysml-beispiel.js';

describe('graphcode render sysml (CR-GC-1084)', () => {
  let repo: string;

  beforeEach(() => {
    repo = legeRepoAn(mkdtempSync(join(tmpdir(), 'graphcode-render-sysml-')), BEISPIEL);
  });

  afterEach(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it('schreibt docs/views/<name>.sysml mit genau dem Text des Exports', async () => {
    const res = await executeRenderSysml({ repoRoot: repo });
    expect(res.out).toBe(join(repo, 'docs', 'views', 'paketstation.sysml'));
    const text = readFileSync(res.out, 'utf8');
    expect(text).toBe(exportiereSysml(BEISPIEL).text);
    expect(text).toContain('FUNC-code-pruefen');
    expect(res.bytes).toBe(Buffer.byteLength(text));
  });

  it('nennt jedes Element, das der Export nicht schreibt, mit Grund', async () => {
    const res = await executeRenderSysml({ repoRoot: repo });
    expect(res.nichtExportiert.map((n) => n.uid)).toEqual(['CR-PS-001']);
    expect(res.nichtExportiert[0]!.grund.length).toBeGreaterThan(0);
  });

  it('--out legt die Datei an den genannten Ort, relativ zum Repo', async () => {
    const res = await executeRenderSysml({ repoRoot: repo, out: 'aus/modell.sysml' });
    expect(res.out).toBe(join(repo, 'aus', 'modell.sysml'));
  });

  it('Aufruf und Zusammenfassung tragen kein Feld syson: SysON liegt jenseits der Schnittstelle (CR-GC-1107)', async () => {
    expect(RenderSysmlOptionenSchema.safeParse({ repoRoot: repo, syson: { url: 'http://localhost:8080', projekt: 'x' } }).success).toBe(false);
    expect(Object.keys(RenderSysmlSummarySchema.shape)).toEqual(['out', 'bytes', 'nichtExportiert']);
    expect(Object.keys(await executeRenderSysml({ repoRoot: repo }))).toEqual(['out', 'bytes', 'nichtExportiert']);
  });

  it('der Graph bleibt unverändert: der Snapshot auf Disk ist danach derselbe', async () => {
    const vorher = readFileSync(join(repo, 'docs', 'graph', 'paketstation.graph.json'), 'utf8');
    await executeRenderSysml({ repoRoot: repo });
    expect(readFileSync(join(repo, 'docs', 'graph', 'paketstation.graph.json'), 'utf8')).toBe(vorher);
  });
});

describe('graphcode render sysml: Automaten aus dem Code (CR-GC-1105)', () => {
  const LAMPE = `import { z } from 'zod';
export const LampModus = z.enum(['Aus', 'An', 'Fehler']);
export const LampTabelle = {
  kind: 'ModeTable', mode: 'LampModus', start: 'Aus', safe: 'Fehler',
  transitions: [
    { from: 'Aus', event: 'ein', to: 'An' },
    { from: 'An', event: 'aus', to: 'Aus' },
    { from: 'An', event: 'defekt', guard: [{ field: 'temp', op: 'gt', value: 90 }], to: 'Fehler' },
  ],
  ignored: [{ mode: 'Aus', event: 'aus' }],
} as const;
`;
  const mitSchema = {
    elements: [
      ...BEISPIEL.elements,
      { id: 'SCHEMA-lamp-modus', type: 'SCHEMA', name: 'LampModus', description: 'Modi der Lampe', attributes: { realRef: { file: 'src/lamp.ts', symbol: 'LampModus', lang: 'ts' } } },
    ],
    traces: BEISPIEL.traces,
  };
  let repo: string;

  beforeEach(() => {
    repo = legeRepoAn(mkdtempSync(join(tmpdir(), 'graphcode-render-automat-')), mitSchema);
    mkdirSync(join(repo, 'src'), { recursive: true });
    writeFileSync(join(repo, 'src', 'lamp.ts'), LAMPE);
  });

  afterEach(() => {
    rmSync(repo, { recursive: true, force: true });
  });

  it('die Tabelle im Code steht als state def im Text; der Import liefert dieselbe Tabelle zurück', async () => {
    const res = await executeRenderSysml({ repoRoot: repo });
    const text = readFileSync(res.out, 'utf8');
    expect(text).toContain("state def <'SCHEMA-lamp-modus.automat'> 'LampModus Automat'");
    expect(res.nichtExportiert.map((n) => n.uid)).toEqual(['CR-PS-001']);
    expect(importiereSysml(text).automaten).toEqual([
      {
        schema: 'SCHEMA-lamp-modus',
        modes: ['Aus', 'An', 'Fehler'],
        table: {
          kind: 'ModeTable', mode: 'LampModus', start: 'Aus', safe: 'Fehler',
          transitions: [
            { from: 'Aus', event: 'ein', to: 'An' },
            { from: 'An', event: 'aus', to: 'Aus' },
            { from: 'An', event: 'defekt', guard: [{ field: 'temp', op: 'gt', value: 90 }], to: 'Fehler' },
          ],
          ignored: [{ mode: 'Aus', event: 'aus' }],
        },
      },
    ]);
  });

  it('ohne Tabelle im Code ist der Text der Export des Graphen ohne Automaten', async () => {
    writeFileSync(join(repo, 'src', 'lamp.ts'), "export const LampModus = ['Aus', 'An'];\n");
    const res = await executeRenderSysml({ repoRoot: repo });
    // `toExportedGraph` reicht realRef nicht an den Export (Stand vor diesem CR): der Vergleichstext hat es auch nicht.
    const ohneBindung = { ...mitSchema, elements: mitSchema.elements.map(({ attributes: _a, ...e }) => e) };
    expect(readFileSync(res.out, 'utf8')).toBe(exportiereSysml(ohneBindung).text);
    expect(readFileSync(res.out, 'utf8')).not.toContain('state def');
  });
});
