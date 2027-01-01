/**
 * TEST-exit-antwort (CR-GC-1110) — welcher Exit-Code eines graphcode-Verbs eine Antwort ist, kein Fehler.
 *
 * `graphcode status` endet mit 1, wenn Host oder Dashboard nicht laufen: So fragt ein Skript den Zustand ab (cli.ts).
 * Die Messung in aise-bok liest diese Regel aus `scripts/retro-kpi.mjs`, wie `befehlsKoepfe`; sie zählt den Code dann nicht als Fehler.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { exitIstAntwort } from '../scripts/retro-kpi.mjs';

const cli = readFileSync(join(__dirname, '..', 'src', 'surface', 'cli-dispatch.ts'), 'utf8');

describe('TEST-exit-antwort (CR-GC-1110)', () => {
  it('Prämisse: cli.ts beendet status mit 1, wenn der Zustand nicht gesund ist', () => {
    expect(cli).toMatch(/process\.exit\(statusIsHealthy\(status\) \? 0 : 1\)/);
  });

  it('graphcode status mit 1 ist eine Antwort, auch über npx', () => {
    expect(exitIstAntwort('graphcode status', 1)).toBe(true);
    expect(exitIstAntwort('npx graphcode status 2>&1', 1)).toBe(true);
  });

  it('jeder andere Code von status und jeder Code eines anderen Verbs ist keine Antwort', () => {
    expect(exitIstAntwort('graphcode status', 2)).toBe(false);
    expect(exitIstAntwort('graphcode status', 137)).toBe(false);
    expect(exitIstAntwort('graphcode reseed', 1)).toBe(false);
    expect(exitIstAntwort('graphcode', 1)).toBe(false);
    expect(exitIstAntwort('ls graphcode status', 1)).toBe(false);
  });
});
