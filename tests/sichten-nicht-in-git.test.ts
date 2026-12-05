/**
 * TEST-sichten-nicht-in-git (CR-GC-1099) — von `docs/views/` steht nichts in git.
 *
 * Das echte Repo, echtes git. Versioniert ist nur das Modell `docs/graph/<name>.graph.json`;
 * die Sichten erzeugt jeder `graph_export` neu auf die Platte. Ein frischer Klon hat den Ordner nicht.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync, rmSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = join(__dirname, '..');
const git = (...args: string[]): string => execFileSync('git', args, { cwd: ROOT, encoding: 'utf8' });

describe('TEST-sichten-nicht-in-git (CR-GC-1099)', () => {
  it('git ls-files docs/views ist leer', () => {
    expect(git('ls-files', 'docs/views').trim()).toBe('');
  });

  it('jede erzeugte Sicht und der Dashboard-Verweis sind ignoriert, das Modell nicht', () => {
    for (const p of ['docs/views/srs.md', 'docs/views/regel-matrix.md', 'docs/views/dashboard.url']) {
      expect(spawnSync('git', ['check-ignore', '-q', p], { cwd: ROOT }).status, p).toBe(0);
    }
    expect(spawnSync('git', ['check-ignore', '-q', 'docs/graph/graphcode.graph.json'], { cwd: ROOT }).status).toBe(1);
  });

  it('die Regel-Matrix erzeugt sich selbst (kein graph_export schreibt sie)', () => {
    const md = join(ROOT, 'docs', 'views', 'regel-matrix.md');
    rmSync(md, { force: true });
    const r = spawnSync(process.execPath, [join(ROOT, 'scripts', 'regel-matrix.mjs')], { cwd: ROOT, encoding: 'utf8' });
    expect(r.status, r.stderr).toBe(0);
    expect(existsSync(md)).toBe(true);
    expect(readFileSync(md, 'utf8')).toMatch(/\| R-01 /);
  }, 60_000);
});
