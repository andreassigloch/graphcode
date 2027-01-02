/**
 * CR-GC-1202 — ein Satz sagt, welcher Testlauf vor der Übergabe gilt: die Spur `npm run verify:code`, wo das
 * Repo sie hat; die volle Suite nur in einem Repo ohne sie (FAQ welche-tests-fahren, Punkt 3 und 7).
 * se-bau, die Vorlage von GRAPHCODE.md und CLAUDE.md dieses Repos sagen dasselbe.
 *
 * TEST-skill-bau-lauf-vor-uebergabe
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { guardrailsContent } from '../src/surface/scaffold-docs.js';

const wurzel = join(__dirname, '..');
const bau = readFileSync(join(wurzel, '.claude', 'commands', 'se-bau.md'), 'utf8');
const umsetzer = bau.split(/^## /m).find((t) => /^Umsetzer/.test(t)) ?? '';
const claude = readFileSync(join(wurzel, 'CLAUDE.md'), 'utf8');

describe('se-bau und die Vorlagen: ein Lauf vor der Übergabe (CR-GC-1202)', () => {
  it('se-bau Version 27', () => {
    expect(bau).toMatch(/^version: 27$/m);
  });
  it('CR-GC-1204 — Koordinator: der Auftrag nennt die passenden Einträge der Wissensdatei', () => {
    const koordinator = bau.split(/^## /m).find((t) => /^Koordinator/.test(t)) ?? '';
    expect(koordinator).toMatch(/Die Wissensdatei des Repos lädt nur in deiner Sitzung, nicht im Agenten \(CR-GC-1203\)/);
    expect(koordinator).toMatch(/Nenne im Auftrag die Einträge, die zum CR passen, je mit vollem Pfad/);
    expect(koordinator).toMatch(/die ersten 20 Zeilen/);
  });
  it('Umsetzer Punkt 6: verify:code, wo das Repo es hat; die volle Suite nur ohne', () => {
    expect(umsetzer).toMatch(/Vor der Übergabe fährst du den Lauf, den das Repo hat: `npm run verify:code`, wo das Repo das Script hat/);
    expect(umsetzer).toMatch(/Die volle Suite des Repos fährst du einmal, bevor du den fertigen CR übergibst, nur in einem Repo ohne `verify:code`\./);
    expect(umsetzer).toMatch(/`vitest run <Datei>`/);
  });
  it('die Vorlage von GRAPHCODE.md sagt es gleich und nennt die volle Suite nicht mehr als Riegel vor dem Schließen', () => {
    const g = guardrailsContent();
    expect(g).not.toMatch(/The full suite is the gate before a change closes/);
    expect(g).toMatch(/Before closing: `verify:code`, else the full suite\./);
  });
  it('CLAUDE.md dieses Repos: kein Volllauf je CR dort, wo verify:code besteht, mit Verweis auf se-bau', () => {
    expect(claude).toMatch(/\*\*No full run per CR where `verify:code` exists\*\* \(CR-GC-1047, se-bau Umsetzer Punkt 6\)/);
    expect(claude).not.toMatch(/\*\*No full run per CR\*\* \(CR-GC-1047\)/);
  });
});
