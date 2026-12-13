/**
 * TEST-precommit-spurwahl (CR-GC-1129) — REQ-hook-nennt-spur: der pre-commit-Hook nennt die Spur,
 * die zum gestagten Diff passt.
 *
 * Spur MODELL nur, wenn jeder gestagte Pfad Modell, Sicht, CR oder Markdown ausserhalb von
 * `.claude/` ist. Sonst nennt der Hook den ersten Pfad ausserhalb der Modell-Spur und die
 * Testmenge der Code-Spur oder die volle Suite.
 *
 * Aufbau: der ECHTE Hook `scripts/githooks/pre-commit` in einem echten Wegwerf-Repo, kein Mock.
 * `VERIFY_MODEL_CMD=true` ersetzt nur den Lauf der Modell-Spur (CR-GC-535). Das Wegwerf-Repo hat
 * kein `dist/`; fuer einen Pfad ausserhalb der Modell-Spur sagt der Hook deshalb die volle Spur an.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';

const HOOK = join(__dirname, '..', 'scripts', 'githooks', 'pre-commit');

/** Legt ein Wegwerf-Repo mit den gestagten Dateien an, faehrt den Hook und raeumt auf. */
function hookFuer(staged: string[]): { status: number; stderr: string } {
  const dir = mkdtempSync(join(tmpdir(), 'gc-spurwahl-'));
  try {
    execFileSync('git', ['init', '-q', dir]);
    for (const rel of staged) {
      mkdirSync(join(dir, dirname(rel)), { recursive: true });
      writeFileSync(join(dir, rel), '# x\n');
    }
    execFileSync('git', ['-C', dir, 'add', '-A']);
    const r = spawnSync('bash', [HOOK], { cwd: dir, encoding: 'utf8', env: { ...process.env, VERIFY_MODEL_CMD: 'true' } });
    return { status: r.status ?? -1, stderr: r.stderr };
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

describe('REQ-hook-nennt-spur: der pre-commit-Hook nennt die Spur zum gestagten Diff', () => {
  it('nur CR, Sicht und Markdown gestaged -> Spur MODELL', () => {
    const r = hookFuer(['docs/cr/open/CR-x.md', 'docs/views/srs.md', 'README.md']);
    expect(r.status).toBe(0);
    expect(r.stderr).toContain('Spur: MODELL');
    expect(r.stderr).not.toContain('ausserhalb der Modell-Spur');
  });

  it('ein Skript gestaged -> nicht Spur MODELL, der Hook nennt den Pfad und die volle Spur', () => {
    const r = hookFuer(['scripts/x.mjs']);
    expect(r.status).toBe(0);
    expect(r.stderr).toContain('scripts/x.mjs liegt ausserhalb der Modell-Spur');
    expect(r.stderr).toContain('Spur: VOLL');
    expect(r.stderr).not.toContain('Spur: MODELL');
  });

  it('ein Skill-Text unter .claude/ ist Markdown und geht trotzdem nicht in die Spur MODELL', () => {
    const r = hookFuer(['.claude/commands/se-x.md']);
    expect(r.status).toBe(0);
    expect(r.stderr).toContain('.claude/commands/se-x.md liegt ausserhalb der Modell-Spur');
    expect(r.stderr).not.toContain('Spur: MODELL');
  });

  it('Markdown und ein Skript zusammen -> der Pfad ausserhalb entscheidet', () => {
    const r = hookFuer(['README.md', 'docs/cr/open/CR-x.md', 'scripts/x.mjs']);
    expect(r.status).toBe(0);
    expect(r.stderr).toContain('scripts/x.mjs liegt ausserhalb der Modell-Spur');
    expect(r.stderr).not.toContain('Spur: MODELL');
  });
});
