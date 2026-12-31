/**
 * TEST-gitignore-sichten (CR-GC-1098) — `graphcode init` und `graphcode update` ignorieren `docs/views/`.
 *
 * Echtes Wegwerf-Repo mit echtem git: `git check-ignore` urteilt, nicht ein Textvergleich.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { scaffold } from '../src/surface/scaffold.js';

const ZEILE = 'docs/views/';
const ignoriert = (repo: string, pfad: string): boolean =>
  spawnSync('git', ['check-ignore', '-q', pfad], { cwd: repo }).status === 0;
const anzahl = (text: string): number => text.split('\n').filter((z) => z.trim() === ZEILE).length;

describe('init und update ignorieren docs/views/ (CR-GC-1098)', () => {
  let repo: string;
  beforeEach(() => {
    repo = mkdtempSync(join(tmpdir(), 'graphcode-gitignore-'));
    execFileSync('git', ['init', '-q'], { cwd: repo });
    mkdirSync(join(repo, 'docs', 'views'), { recursive: true });
  });
  afterEach(() => rmSync(repo, { recursive: true, force: true }));

  it('init legt .gitignore mit der Zeile an; die Sichten sind ignoriert', async () => {
    expect(existsSync(join(repo, '.gitignore'))).toBe(false);
    const res = await scaffold({ action: 'init', repoRoot: repo });
    expect(res.created).toContain('.gitignore');
    expect(readFileSync(join(repo, '.gitignore'), 'utf8')).toBe(`${ZEILE}\n`);
    expect(ignoriert(repo, 'docs/views/srs.md')).toBe(true);
    expect(ignoriert(repo, 'docs/views/dashboard.url')).toBe(true);
    expect(ignoriert(repo, 'docs/graph/x.graph.json')).toBe(false);
  });

  it('init ergänzt eine vorhandene .gitignore ohne Zeilenende und lässt den Rest stehen', async () => {
    writeFileSync(join(repo, '.gitignore'), 'node_modules\ndist/', 'utf8');
    const res = await scaffold({ action: 'init', repoRoot: repo });
    expect(res.updated).toContain('.gitignore');
    expect(readFileSync(join(repo, '.gitignore'), 'utf8')).toBe(`node_modules\ndist/\n${ZEILE}\n`);
  });

  it('ein zweiter Lauf von init und update ändert nichts', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    const nach1 = readFileSync(join(repo, '.gitignore'), 'utf8');
    const init2 = await scaffold({ action: 'init', repoRoot: repo });
    const upd = await scaffold({ action: 'update', repoRoot: repo });
    expect(init2.preserved).toContain('.gitignore');
    expect(upd.preserved).toContain('.gitignore');
    expect(readFileSync(join(repo, '.gitignore'), 'utf8')).toBe(nach1);
    expect(anzahl(nach1)).toBe(1);
  });

  it('update ergänzt die Zeile in einem Repo, das sie noch nicht hat', async () => {
    writeFileSync(join(repo, '.gitignore'), 'docs/views/dashboard.url\n', 'utf8');
    const res = await scaffold({ action: 'update', repoRoot: repo });
    expect(res.updated).toContain('.gitignore');
    expect(readFileSync(join(repo, '.gitignore'), 'utf8')).toBe(`docs/views/dashboard.url\n${ZEILE}\n`);
    expect(ignoriert(repo, 'docs/views/srs.md')).toBe(true);
  });

  it.each(['docs/views', '/docs/views/', '/docs/views', 'docs/views/*'])('die vorhandene Form %s zählt als vorhanden', async (form) => {
    writeFileSync(join(repo, '.gitignore'), `${form}\n`, 'utf8');
    const res = await scaffold({ action: 'init', repoRoot: repo });
    expect(res.preserved).toContain('.gitignore');
    expect(readFileSync(join(repo, '.gitignore'), 'utf8')).toBe(`${form}\n`);
  });

  it('remove lässt die Zeile stehen', async () => {
    await scaffold({ action: 'init', repoRoot: repo });
    const res = await scaffold({ action: 'remove', repoRoot: repo });
    expect(res.removed).not.toContain('.gitignore');
    expect(readFileSync(join(repo, '.gitignore'), 'utf8')).toBe(`${ZEILE}\n`);
  });
});
