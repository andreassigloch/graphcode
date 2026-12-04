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
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { exportiereSysml } from '@sigloch/sysml';
import { executeRenderSysml } from '../src/surface/sysml-verbs.js';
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

  it('der Graph bleibt unverändert: der Snapshot auf Disk ist danach derselbe', async () => {
    const vorher = readFileSync(join(repo, 'docs', 'graph', 'paketstation.graph.json'), 'utf8');
    await executeRenderSysml({ repoRoot: repo });
    expect(readFileSync(join(repo, 'docs', 'graph', 'paketstation.graph.json'), 'utf8')).toBe(vorher);
  });
});
