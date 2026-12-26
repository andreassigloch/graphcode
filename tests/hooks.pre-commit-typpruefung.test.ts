/**
 * TEST-precommit-typpruefung (CR-GC-1197) — REQ-hook-lehnt-typfehler-ab: der pre-commit-Hook lehnt einen Commit ab,
 * nach dem `npm run type-check` einen Typfehler meldet, und faehrt den Type-check nur, wenn der Diff ihn betreffen kann.
 *
 * Aufbau: der ECHTE Hook `scripts/githooks/pre-commit` in einem echten Wegwerf-Repo mit eigenem `type-check`
 * (echtes tsc aus dem node_modules dieses Repos, per Symlink). `VERIFY_MODEL_CMD=true` ersetzt nur den Lauf der Modell-Spur.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

const ROOT = join(__dirname, '..');
const HOOK = join(ROOT, 'scripts', 'githooks', 'pre-commit');
let repo: string;

const write = (rel: string, body: string): void => {
  mkdirSync(join(repo, dirname(rel)), { recursive: true });
  writeFileSync(join(repo, rel), body);
};
function commit(...paths: string[]): { status: number; stderr: string } {
  execFileSync('git', ['add', ...paths], { cwd: repo });
  const r = spawnSync('bash', [HOOK], { cwd: repo, encoding: 'utf8', env: { ...process.env, VERIFY_MODEL_CMD: 'true' } });
  return { status: r.status ?? -1, stderr: r.stderr };
}

beforeAll(() => {
  repo = mkdtempSync(join(tmpdir(), 'gc-typpruefung-'));
  execFileSync('git', ['init', '-q'], { cwd: repo });
  symlinkSync(join(ROOT, 'node_modules'), join(repo, 'node_modules'));
  write('package.json', JSON.stringify({ name: 'x', version: '1.0.0', scripts: { 'type-check': 'tsc -p tsconfig.json' } }));
  write('tsconfig.json', JSON.stringify({ compilerOptions: { target: 'ES2020', module: 'ES2020', strict: true, noEmit: true, types: [] }, include: ['src/**/*'] }));
  write('docs/graph/x.graph.json', JSON.stringify({ elements: [], traces: [], graphVersion: 1 }));
  write('src/a.ts', 'export const a: number = 1;\n');
});

afterAll(() => rmSync(repo, { recursive: true, force: true }));

describe('REQ-hook-lehnt-typfehler-ab: der pre-commit-Hook faehrt den Type-check, wenn der Diff ihn betreffen kann', () => {
  it('fehlerfreie .ts-Datei -> der Hook faehrt den Type-check und laesst durch', () => {
    const r = commit('-A');
    expect(r.status, r.stderr).toBe(0);
    expect(r.stderr).toContain('type-check laeuft jetzt');
  }, 60_000);

  it('eingeschmuggelter Typfehler in einer .ts-Datei -> BLOCKED (CR-GC-1197) mit Fehlerzeile und Behebung', () => {
    write('src/a.ts', 'export const a: number = "kein Zahlwert";\n');
    const r = commit('src/a.ts');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('src/a.ts');
    expect(r.stderr).toContain('TS2322');
    expect(r.stderr).toContain('BLOCKED (CR-GC-1197)');
    expect(r.stderr).toContain('Behebung');
  }, 60_000);

  it('derselbe Typfehler im Baum, aber nur Markdown gestaged -> der Type-check laeuft nicht', () => {
    write('README.md', '# x\n');
    execFileSync('git', ['reset', '-q'], { cwd: repo });
    const r = commit('README.md');
    expect(r.status, r.stderr).toBe(0);
    expect(r.stderr).not.toContain('type-check');
  }, 60_000);

  it('ein Repo ohne `type-check` in der package.json -> nichts wird gefahren, auch bei gestagter .ts-Datei', () => {
    write('package.json', JSON.stringify({ name: 'x', version: '1.0.0' }));
    write('src/b.ts', 'export const b: number = "auch falsch";\n');
    execFileSync('git', ['reset', '-q'], { cwd: repo });
    const r = commit('package.json', 'src/b.ts');
    expect(r.stderr).not.toContain('type-check');
    expect(r.stderr).not.toContain('CR-GC-1197');
  }, 60_000);
});
