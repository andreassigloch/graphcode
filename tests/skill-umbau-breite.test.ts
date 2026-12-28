/**
 * CR-GC-1201 — se-umbau liest vor dem Zug die Breite der Ebenen, die er berührt (RD-04).
 * Der Test pinnt den Absatz und prüft die Regel-ID gegen den Katalog (Positivkontrolle: eine erfundene ID fällt auf).
 * Der Absatz nennt keine Zahl und verlangt kein Aufräumen von Altbestand.
 *
 * TEST-skill-umbau-breite
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ALL_RULE_DEFS } from '@sigloch/contracts/se';

const text = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-umbau.md'), 'utf8');
const von = text.indexOf('**Lies vor dem Zug die Breite');
const abschnitt = text.slice(von, text.indexOf('**„Fertig" heißt'));
const ids = new Set(ALL_RULE_DEFS.map((r: { id: string }) => r.id));

describe('se-umbau: Befund RD-04 (CR-GC-1201)', () => {
  it('der Absatz steht und nennt RD-04, das im Katalog steht', () => {
    expect(von).toBeGreaterThan(0);
    expect(abschnitt.length).toBeGreaterThan(800);
    expect(abschnitt).toContain('RD-04');
    expect(ids.has('RD-04')).toBe(true);
    expect(ids.has('RD-99')).toBe(false);
  });
  it('der Agent liest Eltern-FUNC und MOD vor dem Zug und die Regel über graph_help', () => {
    expect(abschnitt).toMatch(/graph_get_node/);
    expect(abschnitt).toMatch(/graph_help RD-04/);
    expect(abschnitt).toMatch(/Eltern-FUNC/);
    expect(abschnitt).toMatch(/`allocate`/);
  });
  it('je Art des Umbaus eine Zeile: neu anlegen, ersetzen/auflösen, löschen, umhängen', () => {
    for (const art of ['Neu anlegen', 'Ersetzen und Auflösen', 'Löschen', 'Umhängen']) {
      expect(abschnitt).toContain(`*${art}:*`);
    }
    expect(abschnitt).toMatch(/Zwischen-FUNC/);
  });
  it('Altbestand bleibt: keine Zahl, kein Umhängen unberührter Geschwister, kein Satz zum Umgehen', () => {
    expect(abschnitt).toMatch(/räumt sie nicht nebenbei auf/);
    expect(abschnitt).toMatch(/Geschwister um, die der Umbau nicht berührt/);
    expect(abschnitt.replace(/CR-GC-\d+/g, '').replace(/RD-\d+/g, '')).not.toMatch(/\d/);
    expect(abschnitt).not.toMatch(/\b(?:neun|zehn)\b/i);
    expect(abschnitt).not.toMatch(/umgeh|abnehm|ignorier|unterdr/i);
  });
  it('die Prüfliste nennt die Breite', () => {
    expect(text).toMatch(/Breite der Eltern-FUNC und des MOD vor dem Zug gelesen/);
  });
});
