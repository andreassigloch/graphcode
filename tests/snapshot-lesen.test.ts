/**
 * Die Modelldatei hat je einen Leser fuer Pfad, Inhalt und Marke (CR-GC-1235):
 * snapshotPfad, leseSnapshot, exportMarke, dazu kantenOhneMuster als eine Pruefung fuer Import und Reparaturliste.
 */
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { basename, dirname, join } from 'node:path';
import type { Graph } from '@sigloch/graph-api-core';
import { applyReseed, kantenOhneMuster, leseSnapshot, snapshotPfad, type ImportTarget } from '../src/kernel/harness-import.js';
import { EXPORT_PENDING_REL, exportMarke, setExportPending } from '../src/kernel/export-marker.js';
import { exportGraphJson } from '../src/projections/exporter.js';

const graph: Graph = {
  nodes: [
    { uid: 'FUNC-a', type: 'FUNC', name: 'a', description: 'tut a', attributes: { realRef: { file: 'src/a.ts' } } },
    { uid: 'REQ-a', type: 'REQ', name: 'ra', description: 'a gilt', attributes: { kinds: ['functional'] } },
  ],
  edges: [{ sourceId: 'FUNC-a', targetId: 'REQ-a', edgeType: 'satisfy', attributes: { note: 'x' } }],
};

let repo: string;
beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'snapshot-lesen-'));
});
afterEach(() => rmSync(repo, { recursive: true, force: true }));

const lege = (name: string, text: string): void => {
  const abs = join(repo, 'docs/graph', `${name}.graph.json`);
  mkdirSync(dirname(abs), { recursive: true });
  writeFileSync(abs, text);
};

describe('Inhalt', () => {
  it('Export und Lesen ergeben denselben Graphen, samt Kantenattributen', () => {
    expect(leseSnapshot(JSON.parse(exportGraphJson({ graph })))).toEqual({ graph, graphVersion: 0 });
  });
  it('liest den Trailer graphVersion', () => {
    expect(leseSnapshot({ ...JSON.parse(exportGraphJson({ graph })), graphVersion: 42 }).graphVersion).toBe(42);
  });
  it('weist eine Datei ohne die Form des Exports ab', () => {
    expect(() => leseSnapshot({ elements: 'nein' })).toThrow();
  });
});

describe('Pfad', () => {
  it('folgt der systemId, auch ohne Datei', () => {
    expect(snapshotPfad({ repoRoot: repo, systemId: 'demo' })).toBe(join('docs', 'graph', 'demo.graph.json'));
  });
  it('findet ohne systemId die Datei mit dem Namen des Ordners vor anderen', () => {
    lege('aaa', '{}');
    expect(basename(snapshotPfad({ repoRoot: repo }))).toBe('aaa.graph.json');
    lege(basename(repo), '{}');
    expect(basename(snapshotPfad({ repoRoot: repo }))).toBe(`${basename(repo)}.graph.json`);
  });
  it('erfindet ohne Modelldatei keinen Pfad', () => {
    expect(() => snapshotPfad({ repoRoot: repo })).toThrow(/kein Snapshot/);
  });
});

describe('Marke', () => {
  it('liegt nicht, liegt mit Rueckstand, liegt als Altmarke ohne Rueckstand', () => {
    expect(exportMarke({ repoRoot: repo })).toEqual({ liegt: false, rueckstand: null });
    setExportPending(repo);
    setExportPending(repo);
    expect(exportMarke({ repoRoot: repo })).toMatchObject({ liegt: true, rueckstand: { versionsBehind: 2 } });
    writeFileSync(join(repo, EXPORT_PENDING_REL), 'model changed, run graph_export\n');
    expect(exportMarke({ repoRoot: repo })).toEqual({ liegt: true, rueckstand: null });
  });
});

describe('Kanten ohne Muster und Reseed', () => {
  it('nennt nur die Kante, die der Store nicht halten kann', () => {
    const krumm = { sourceId: 'REQ-a', targetId: 'FUNC-a', edgeType: 'satisfy', attributes: {} };
    const haengend = { sourceId: 'REQ-a', targetId: 'FUNC-fehlt', edgeType: 'satisfy', attributes: {} };
    expect(kantenOhneMuster({ graph: { ...graph, edges: [...graph.edges, krumm, haengend] } })).toEqual([
      { source: 'REQ-a', target: 'FUNC-a', type: 'satisfy', reason: 'no-pattern' },
    ]);
  });
  it('leert den Store erst, wenn die Datei gelesen und geprueft ist', async () => {
    const zuege: string[] = [];
    const ziel: ImportTarget = {
      repoRoot: repo,
      systemId: 'demo',
      clear: async () => void zuege.push('leeren'),
      replace: async () => void zuege.push('laden'),
    };
    const pfad = snapshotPfad({ repoRoot: repo, systemId: 'demo' });
    lege('demo', '{"elements": 1}');
    await expect(applyReseed({ target: ziel, relPath: pfad })).rejects.toThrow();
    expect(zuege).toEqual([]);
    lege('demo', exportGraphJson({ graph }));
    await applyReseed({ target: ziel, relPath: pfad });
    expect(zuege).toEqual(['leeren', 'laden']);
  });
});

