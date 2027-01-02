/**
 * TEST-rahmen-verb (CR-GC-1257): `graphcode rahmen` am eigenen Repo und am gebauten Paket. Der eigene Stand hat
 * 0 Verstöße ohne Ausnahmeliste; ein Zugriff ohne Erlaubnis endet mit Exit 1.
 *
 * @author andreas@siglochconsulting
 */
import { spawnSync } from 'node:child_process';
import { chmodSync, mkdtempSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { executeRahmen } from '../src/surface/rahmen-verb.js';

const WURZEL = join(import.meta.dirname, '..');
let repo: string;
const schreibe = (datei: string, inhalt: string): void => {
  mkdirSync(join(repo, datei, '..'), { recursive: true });
  writeFileSync(join(repo, datei), inhalt);
};
const verb = () => spawnSync(process.execPath, [join(WURZEL, 'dist', 'cli.js'), 'rahmen'], { cwd: repo, encoding: 'utf8' });

beforeAll(() => {
  repo = mkdtempSync(join(tmpdir(), 'rahmen-verb-'));
  schreibe('tsconfig.json', JSON.stringify({ compilerOptions: { target: 'ES2022', module: 'ES2022' }, include: ['src/**/*'] }));
  schreibe(
    'docs/graph/wegwerf.graph.json',
    JSON.stringify({
      elements: [{ id: 'FUNC-tun', type: 'FUNC', name: 'tun', description: 'tun', realRef: { file: 'src/tun.ts', symbol: 'tun', lang: 'ts' } }],
      traces: [],
      graphVersion: 1,
    }),
  );
});
afterAll(() => rmSync(repo, { recursive: true, force: true }));

describe('TEST-rahmen-verb: das Verb rahmen', () => {
  it('am eigenen Repo: kein Verstoß', () => {
    const r = executeRahmen({ repoRoot: WURZEL });
    expect([r.verstoesse, r.abgleich]).toEqual([[], []]);
    expect(r.ungeprueft.length).toBeGreaterThan(0);
  }, 120_000);

  it('Code im Rahmen: Exit 0', () => {
    schreibe('src/tun.ts', 'export function tun(): number {\n  return 1;\n}\n');
    const r = verb();
    expect(r.status, r.stderr).toBe(0);
  }, 60_000);

  it('Zugriff ohne Erlaubnis: Exit 1 mit Ort, Mittel und dem, was fehlt', () => {
    schreibe('src/tun.ts', 'export function tun(): number {\n  return Date.now();\n}\n');
    const r = verb();
    expect(r.status, r.stderr).toBe(1);
    expect(r.stderr).toMatch(/zugriff src\/tun\.ts:2 .*Date\.now.*fehlt: \[erlaubt uhr\].*FUNC-tun/);
  }, 60_000);

  it('ein Commit nur mit dem Modell: der Hook prüft den Rahmen und bricht ab', () => {
    const git = (...args: string[]) =>
      spawnSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', ...args], {
        cwd: repo,
        encoding: 'utf8',
        env: { ...process.env, VERIFY_MODEL_CMD: 'true' },
      });
    schreibe('src/tun.ts', 'export function tun(): number {\n  return Date.now();\n}\n');
    schreibe('scripts/githooks/pre-commit', readFileSync(join(WURZEL, 'scripts', 'githooks', 'pre-commit'), 'utf8'));
    chmodSync(join(repo, 'scripts', 'githooks', 'pre-commit'), 0o755);
    schreibe('package.json', JSON.stringify({ type: 'module' }));
    schreibe('dist/cli.js', `import ${JSON.stringify(pathToFileURL(join(WURZEL, 'dist', 'cli.js')).href)};\n`);
    git('init', '-q');
    git('add', 'src');
    expect(git('commit', '-q', '-m', 'code').status).toBe(0);
    git('config', 'core.hooksPath', 'scripts/githooks');
    git('add', 'docs/graph');
    const r = git('commit', '-q', '-m', 'modell');
    expect(r.stderr).not.toContain('unbound variable');
    expect(r.stderr).toMatch(/zugriff src\/tun\.ts:2 .*Date\.now/);
    expect(r.status).toBe(1);
  }, 60_000);

  it('die CI führt das Verb aus', () => {
    expect(readFileSync(join(WURZEL, '.github', 'workflows', 'ci.yml'), 'utf8')).toContain('node dist/cli.js rahmen');
    expect(readFileSync(join(WURZEL, 'scripts', 'githooks', 'pre-commit'), 'utf8')).toContain('cli.js" rahmen');
  });
});
