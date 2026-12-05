/**
 * TEST import-sysml (CR-GC-1084) — `graphcode import-sysml <datei> [--apply]`.
 *
 * Echtes Temp-Repo, echte Disk-Kuzu, echtes Gate ueber die Tool-Schicht. Der SysML-Text entsteht mit
 * `render sysml` aus einem zweiten Repo mit dem vollen Beispielgraphen; das Ziel-Repo kennt den TEST
 * und seine verify-Kante nicht. Persistenz wird am Snapshot auf Disk gelesen, nie im Speicher.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { executeImportSysml, executeRenderSysml, fehlendeKommandos } from '../src/surface/sysml-verbs.js';
import { BEISPIEL, legeRepoAn } from './fixtures/sysml-beispiel.js';

const OHNE_TEST = {
  elements: BEISPIEL.elements.filter((e) => e.id !== 'TEST-antwort'),
  traces: BEISPIEL.traces.filter((t) => t.source !== 'TEST-antwort'),
};

const snapshot = (repo: string): { elements: Array<{ id: string }>; traces: Array<{ source: string; type: string; target: string }> } =>
  JSON.parse(readFileSync(join(repo, 'docs', 'graph', 'paketstation.graph.json'), 'utf8'));

describe('graphcode import-sysml (CR-GC-1084)', () => {
  let quelle: string;
  let ziel: string;
  let datei: string;

  beforeEach(async () => {
    quelle = legeRepoAn(mkdtempSync(join(tmpdir(), 'graphcode-sysml-quelle-')), BEISPIEL);
    ziel = legeRepoAn(mkdtempSync(join(tmpdir(), 'graphcode-sysml-ziel-')), OHNE_TEST);
    datei = (await executeRenderSysml({ repoRoot: quelle })).out;
  });

  afterEach(() => {
    rmSync(quelle, { recursive: true, force: true });
    rmSync(ziel, { recursive: true, force: true });
  });

  it('ohne --apply: Urteil des Gates und Zahl des Fehlenden, aber nichts geschrieben', async () => {
    const vorher = readFileSync(join(ziel, 'docs', 'graph', 'paketstation.graph.json'), 'utf8');
    const res = await executeImportSysml({ repoRoot: ziel, datei });
    expect(res.applied).toBe(false);
    expect(res.neu).toEqual({ knoten: 1, kanten: 1 });
    expect(res.gate?.success).toBe(true);
    expect(res.graphVersionNachher).toBe(res.graphVersionVorher);
    expect(readFileSync(join(ziel, 'docs', 'graph', 'paketstation.graph.json'), 'utf8')).toBe(vorher);
  });

  it('mit --apply: legt nur den fehlenden TEST und seine Kante an, auf Disk', async () => {
    const res = await executeImportSysml({ repoRoot: ziel, datei, apply: true });
    expect(res.applied).toBe(true);
    expect(res.gate?.success).toBe(true);
    expect(res.graphVersionNachher).toBeGreaterThan(res.graphVersionVorher);
    const nach = snapshot(ziel);
    expect(nach.elements.map((e) => e.id).sort()).toEqual(BEISPIEL.elements.map((e) => e.id).sort());
    expect(nach.traces.some((t) => t.source === 'TEST-antwort' && t.type === 'verify' && t.target === 'REQ-antwort')).toBe(true);
    expect(nach.traces).toHaveLength(BEISPIEL.traces.length);
  });

  it('Rundreise: die Datei aus render sysml desselben Graphen legt nichts an und bewegt die graphVersion nicht', async () => {
    const res = await executeImportSysml({ repoRoot: quelle, datei, apply: true });
    expect(res.neu).toEqual({ knoten: 0, kanten: 0 });
    expect(res.befunde).toEqual([]);
    expect(res.gate).toBeNull();
    expect(res.graphVersionNachher).toBe(res.graphVersionVorher);
  });

  it('Rundreise am Selbstmodell: render sysml, dann import-sysml --apply legt nichts an (CR-SM-471 Schritt 5.1)', async () => {
    const selbst = JSON.parse(readFileSync(join(__dirname, '..', 'docs', 'graph', 'graphcode.graph.json'), 'utf8'));
    const repo = legeRepoAn(mkdtempSync(join(tmpdir(), 'graphcode-sysml-selbst-')), selbst);
    try {
      const render = await executeRenderSysml({ repoRoot: repo });
      expect(render.nichtExportiert.every((n) => n.typ === 'CR' || n.typ === 'MS')).toBe(true);
      const res = await executeImportSysml({ repoRoot: repo, datei: render.out, apply: true });
      expect(res.befunde).toEqual([]);
      expect(res.neu).toEqual({ knoten: 0, kanten: 0 });
      expect(res.gate).toBeNull();
      expect(res.graphVersionNachher).toBe(res.graphVersionVorher);
    } finally {
      rmSync(repo, { recursive: true, force: true });
    }
  }, 120_000);

  it('eine Kante, die der Import mehrfach liefert (mehrere Teile derselben Definition), zaehlt einmal', () => {
    const doppelt = {
      elements: [],
      traces: [
        { source: 'SYS-paketstation', target: 'UC-abholen', type: 'compose' },
        { source: 'SYS-paketstation', target: 'UC-abholen', type: 'compose' },
      ],
    };
    const leer = { nodes: [], edges: [] } as unknown as Parameters<typeof fehlendeKommandos>[0];
    expect(fehlendeKommandos(leer, doppelt).filter((k) => k.op === 'add-edge')).toHaveLength(1);
  });

  it('ein Automat des Textes: das SCHEMA entsteht, die Tabelle nicht; die Zusammenfassung meldet sie als Befund (CR-GC-1105)', async () => {
    const aut = join(ziel, 'ampel.sysml');
    writeFileSync(aut, "package P { state def <'SCHEMA-ampel'> Ampel { entry; then rot; state rot; state gruen; transition first rot accept weiter then gruen; transition first gruen accept weiter then rot; } }");
    const res = await executeImportSysml({ repoRoot: ziel, datei: aut, apply: true });
    expect(res.applied).toBe(true);
    expect(res.neu).toEqual({ knoten: 1, kanten: 0 });
    expect(res.befunde).toHaveLength(1);
    expect(res.befunde[0]).toMatchObject({ ort: 'SCHEMA-ampel', schluesselwort: 'state def' });
    expect(res.befunde[0]!.grund).toContain('2 Übergängen');
    expect(res.befunde[0]!.grund).toContain('nicht im Modell');
    expect(snapshot(ziel).elements.map((e) => e.id)).toContain('SCHEMA-ampel');
  });

  it('eine Datei, die es nicht gibt, ist ein Fehler mit Pfad', async () => {
    await expect(executeImportSysml({ repoRoot: ziel, datei: join(ziel, 'fehlt.sysml') })).rejects.toThrow(/fehlt\.sysml/);
  });
});
