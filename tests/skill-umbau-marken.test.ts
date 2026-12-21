/**
 * CR-GC-1170 — se-umbau liest die erreichten Marken vor dem ersten und nach dem letzten Zug.
 *
 * Bis das Änderungsmanagement auf Elementebene entschieden ist (ITEM-2026-2067), führt der Skill
 * die Regel „nach einer Änderung ist jede vorher erreichte Marke wieder erreicht" von Hand. Der Test
 * hält die Pflichtstellen fest: beide Lesungen von graph_readiness (Feld marks), den Satz
 * „zurückholen oder begründen", FMEA-Nachtrag und IRR als offenen Punkt, und beide Punkte in der
 * Abschluss-Prüfliste (dort geprüft, nicht irgendwo in der Datei).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const skill = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-umbau.md'), 'utf8');
const ab = skill.indexOf('## Abschluss-Prüfliste');
const liste = ab < 0 ? '' : skill.slice(ab);
const rumpf = ab < 0 ? skill : skill.slice(0, ab);

describe('TEST-skill-umbau-marken (CR-GC-1170)', () => {
  it('die Abschluss-Prüfliste ist vorhanden', () => {
    expect(ab).toBeGreaterThan(0);
  });

  it('liest graph_readiness mit marks vor dem ersten Zug', () => {
    expect(rumpf).toMatch(/Vor dem ersten Zug[^\n]*`graph_readiness`[^\n]*`marks`/);
  });

  it('liest sie nach dem letzten Zug wieder', () => {
    expect(rumpf).toMatch(/Nach dem letzten Zug[^\n]*`graph_readiness`[^\n]*`marks`/);
  });

  it('eine verlorene Marke: zurückholen oder begründen', () => {
    expect(rumpf).toMatch(/zurückholen oder begründen/);
  });

  it('FMEA-Nachtrag und IRR stehen als offener Punkt im CR, der Autor entscheidet', () => {
    expect(rumpf).toMatch(/`se-fmea`/);
    expect(rumpf).toMatch(/`se-irr`/);
    expect(rumpf).toMatch(/offene[rn]? Punkt/);
    expect(rumpf).toMatch(/Autor entscheidet/);
  });

  it('beide Punkte stehen in der Abschluss-Prüfliste', () => {
    expect(liste).toMatch(/- \[ \][^\n]*`graph_readiness`[^\n]*`marks`[^\n]*zurückholen oder begründen/);
    expect(liste).toMatch(/- \[ \][^\n]*`se-fmea`[^\n]*`se-irr`[^\n]*Autor/);
  });

  it('die Skill-Version steigt auf 7 (jede Textänderung, FAQ skill-ablage-und-version)', () => {
    expect(skill).toMatch(/^version: 7$/m);
  });
});
