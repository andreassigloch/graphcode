/**
 * TEST-commit-check-vertrag (CR-GC-1066) — die Commit-Prüfung schützt den Vertragsinhalt.
 *
 * Ein Wegwerf-Repo, `core.hooksPath` zeigt auf die ECHTEN Hooks dieses Repos, committet wird mit echtem
 * `git commit`. Die Datei unter `tests/vertrag/` trägt die Zeile `const INHALT_HASH = '…';`. Ändert ein Commit
 * diese Zeile, muss die Nachricht einen `CR-GC-…` nennen; jede andere Änderung der Datei braucht ihn nicht.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { execFileSync, spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const HOOKS = join(process.cwd(), 'scripts', 'githooks');
const DATEI = join('tests', 'vertrag', 'SCHEMA-x.vertrag.test.ts');
const hash = (c: string): string => c.repeat(64);

let repo: string;

const vertragstest = (inhalt: string, fall = 'a'): string =>
  `// erzeugt aus dem Modell\nconst INHALT_HASH = '${hash(inhalt)}';\nit("Fall ${fall}", () => {});\n`;
function write(rel: string, body: string): void {
  mkdirSync(join(repo, rel, '..'), { recursive: true });
  writeFileSync(join(repo, rel), body);
}
function commit(message: string, ...paths: string[]): { status: number; stderr: string } {
  execFileSync('git', ['add', ...paths], { cwd: repo });
  const r = spawnSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '-m', message], {
    cwd: repo,
    encoding: 'utf8',
    env: { ...process.env, VERIFY_MODEL_CMD: 'true' },
  });
  return { status: r.status ?? -1, stderr: r.stderr };
}

beforeAll(() => {
  repo = mkdtempSync(join(tmpdir(), 'commit-vertrag-'));
  execFileSync('git', ['init', '-q'], { cwd: repo });
  execFileSync('git', ['config', 'core.hooksPath', HOOKS], { cwd: repo });
  write('docs/graph/wegwerf.graph.json', JSON.stringify({ elements: [], traces: [], graphVersion: 1 }) + '\n');
  write(DATEI, vertragstest('a'));
});

afterAll(() => rmSync(repo, { recursive: true, force: true }));

describe('TEST-commit-check-vertrag (CR-GC-1066): Hash-Zeile einer Vertragsdatei ändert sich nur mit CR', () => {
  it('eine neue Vertragsdatei ohne CR in der Nachricht wird abgelehnt', () => {
    const r = commit('feat: Vertragstest', '-A');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('BLOCKED (CR-GC-1066)');
    expect(r.stderr).toContain(DATEI);
  }, 60_000);

  it('dieselbe Datei mit CR-GC-… in der Nachricht wird angenommen', () => {
    const r = commit('feat: Vertragstest (CR-GC-1066)', '-A');
    expect(r.status, r.stderr).toBe(0);
  }, 60_000);

  it('geänderte Hash-Zeile ohne CR in der Nachricht wird abgelehnt und nennt die Datei', () => {
    write(DATEI, vertragstest('b'));
    const r = commit('fix: Schema erweitert', DATEI);
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('BLOCKED (CR-GC-1066)');
    expect(r.stderr).toContain(DATEI);
  }, 60_000);

  it('dieselbe geänderte Hash-Zeile mit CR-GC-… in der Nachricht wird angenommen', () => {
    const r = commit('fix: Schema erweitert (CR-GC-1234)', DATEI);
    expect(r.status, r.stderr).toBe(0);
  }, 60_000);

  it('eine Änderung der Datei ohne die Hash-Zeile braucht keinen CR', () => {
    write(DATEI, vertragstest('b', 'zusatz'));
    const r = commit('test: Fall umbenannt', DATEI);
    expect(r.status, r.stderr).toBe(0);
  }, 60_000);
});
