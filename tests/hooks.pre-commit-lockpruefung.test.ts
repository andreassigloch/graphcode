/**
 * TEST-precommit-lockpruefung (CR-GC-1197) — REQ-hook-lehnt-veraltete-lock-ab: der pre-commit-Hook lehnt einen Commit ab,
 * nach dem der Spiegel der Abhaengigkeiten in `package-lock.json` nicht zu `package.json` passt (dann bricht `npm ci`
 * in der CI ab), und liest dafuer den gestagten Stand.
 *
 * Aufbau: der ECHTE Hook `scripts/githooks/pre-commit` in einem echten Wegwerf-Repo. `VERIFY_MODEL_CMD=true` ersetzt nur den Lauf
 * der Modell-Spur. Das Register wird nie gefragt: ein `npm` im PATH des Tests beantwortet `npm view` aus der Umgebung
 * (REGISTER=veroeffentlicht | unveroeffentlicht | down) und reicht jeden anderen Aufruf an das echte npm durch.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, chmodSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const HOOK = join(__dirname, '..', 'scripts', 'githooks', 'pre-commit');
let repo: string;
let attrappe: string;
let register = 'down';

const pkg = (dep: string): string => JSON.stringify({ name: 'x', version: '1.0.0', dependencies: { y: dep } }, null, 2);
const lock = (dep: string, aufgeloest = '1.0.0'): string =>
  JSON.stringify({
    name: 'x', version: '1.0.0', lockfileVersion: 3,
    packages: { '': { name: 'x', version: '1.0.0', dependencies: { y: dep } }, 'node_modules/y': { version: aufgeloest } },
  }, null, 2);
const write = (rel: string, body: string): void => writeFileSync(join(repo, rel), body);
function hook(): { status: number; stderr: string } {
  const r = spawnSync('bash', [HOOK], { cwd: repo, encoding: 'utf8', env: { ...process.env, VERIFY_MODEL_CMD: 'true', PATH: `${attrappe}:${process.env.PATH}`, REGISTER: register } });
  return { status: r.status ?? -1, stderr: r.stderr };
}
function commit(...paths: string[]): { status: number; stderr: string } {
  execFileSync('git', ['add', ...paths], { cwd: repo });
  return hook();
}
const festschreiben = (): void => {
  execFileSync('git', ['-c', 'user.email=t@t', '-c', 'user.name=t', 'commit', '-q', '--no-verify', '-m', 'x'], { cwd: repo });
};

beforeAll(() => {
  const echtes = execFileSync('which', ['npm'], { encoding: 'utf8' }).trim();
  attrappe = mkdtempSync(join(tmpdir(), 'gc-npm-attrappe-'));
  writeFileSync(join(attrappe, 'npm'), `#!/bin/bash
if [ "$1" = view ]; then
  case "$REGISTER" in
    veroeffentlicht) echo '"3.0.0"'; exit 0 ;;
    unveroeffentlicht) echo '{"error":{"code":"E404","summary":"No match found"}}'; exit 1 ;;
    *) echo '{"error":{"code":"ECONNREFUSED"}}'; exit 1 ;;
  esac
fi
exec ${echtes} "$@"
`);
  chmodSync(join(attrappe, 'npm'), 0o755);
  repo = mkdtempSync(join(tmpdir(), 'gc-lockpruefung-'));
  execFileSync('git', ['init', '-q'], { cwd: repo });
  write('package.json', pkg('^1.0.0'));
  write('package-lock.json', lock('^1.0.0'));
});

afterAll(() => {
  rmSync(repo, { recursive: true, force: true });
  rmSync(attrappe, { recursive: true, force: true });
});

describe('REQ-hook-lehnt-veraltete-lock-ab: der pre-commit-Hook prueft den gestagten Lock-Spiegel', () => {
  it('package.json und Lock passen -> der Commit geht durch', () => {
    const r = commit('package.json', 'package-lock.json');
    expect(r.status, r.stderr).toBe(0);
    festschreiben();
  });

  it('package.json hebt die Range an, das Lock bleibt -> BLOCKED (CR-GC-1197) mit Paket, beiden Ranges und Behebung', () => {
    write('package.json', pkg('^2.0.0'));
    const r = commit('package.json');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('BLOCKED (CR-GC-1197)');
    expect(r.stderr).toContain('y  package.json=^2.0.0  lock=^1.0.0');
    expect(r.stderr).toContain('npm install');
  });

  it('gelesen wird der gestagte Stand: ein ausgebessertes Lock im Arbeitsbaum, aber nicht gestaget -> BLOCKED', () => {
    write('package-lock.json', lock('^2.0.0'));
    const r = hook();
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('BLOCKED (CR-GC-1197)');
  });

  it('das Lock ist mitgestaget -> der Commit geht durch', () => {
    const r = commit('package.json', 'package-lock.json');
    expect(r.status, r.stderr).toBe(0);
    festschreiben();
  });

  it('nur das Lock weicht ab (Paket in package.json entfernt, im Lock-Spiegel geblieben) -> BLOCKED', () => {
    write('package.json', JSON.stringify({ name: 'x', version: '1.0.0' }, null, 2));
    const r = commit('package.json');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('y  package.json=—  lock=^2.0.0');
  });

  it('Vorfall: der Spiegel stimmt, die aufgeloeste Version erfuellt die Range nicht, eine passende Version ist veroeffentlicht -> BLOCKED mit npm install', () => {
    write('package.json', pkg('^3.0.0'));
    write('package-lock.json', lock('^3.0.0', '2.0.0'));
    register = 'veroeffentlicht';
    const r = commit('package.json', 'package-lock.json');
    expect(r.status).toBe(1);
    expect(r.stderr).toContain('BLOCKED (CR-GC-1197)');
    expect(r.stderr).toContain('y: Lock hat 2.0.0, package.json verlangt ^3.0.0, veroeffentlicht ist 3.0.0');
    expect(r.stderr).toContain('npm install');
  });

  it('Floor vor dem Publish: gleiche Lage, aber keine passende Version veroeffentlicht -> durchgelassen mit dem Satz "noch nicht veroeffentlicht"', () => {
    register = 'unveroeffentlicht';
    const r = hook();
    expect(r.status, r.stderr).toBe(0);
    expect(r.stderr).toContain('noch nicht veroeffentlicht, Lock kann nicht folgen');
    festschreiben();
  });

  it('Register nicht erreichbar -> durchgelassen, der Hook sagt, dass nicht geprueft wurde', () => {
    register = 'down';
    write('package.json', pkg('^4.0.0'));
    write('package-lock.json', lock('^4.0.0', '2.0.0'));
    const r = commit('package.json', 'package-lock.json');
    expect(r.status, r.stderr).toBe(0);
    expect(r.stderr).toContain('Register nicht erreichbar, nicht geprueft');
    festschreiben();
  });

  it('ein Commit ohne package.json im Diff prueft das Lock nicht', () => {
    write('package.json', pkg('^9.0.0'));
    write('README.md', '# x\n');
    execFileSync('git', ['reset', '-q'], { cwd: repo });
    const r = commit('README.md');
    expect(r.status, r.stderr).toBe(0);
    expect(r.stderr).not.toContain('CR-GC-1197');
  });
});
