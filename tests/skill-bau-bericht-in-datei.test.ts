/**
 * TEST-skill-bau-bericht-in-datei (CR-GC-1193): der Umsetzer schreibt den vollen Bericht in eine Datei,
 * deren Pfad der Auftrag nennt, und meldet dem Koordinator höchstens 10 Zeilen; der Koordinator liest
 * die Datei auszugsweise.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const text = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-bau.md'), 'utf8');
const abschnitt = (titel: RegExp) => text.split(/^## /m).slice(1).find((t) => titel.test(t.split('\n')[0])) ?? '';
const koordinator = abschnitt(/Koordinator/);
const umsetzer = abschnitt(/Umsetzer/);
const zeilen = umsetzer.split('\n');
const punkt8 = zeilen.slice(zeilen.findIndex((z) => z.startsWith('8. '))).join('\n');

describe('CR-GC-1193: Bericht in Datei, höchstens 10 Zeilen', () => {
  it('der Bericht steht in einer Datei, deren Pfad der Auftrag nennt', () => {
    expect(punkt8).toMatch(/Der Abschlussbericht steht in einer Datei, deren Pfad der Auftrag nennt/);
  });
  it('die Meldung an den Koordinator hat höchstens 10 Zeilen: Ergebnis, Datei des Berichts, offene Punkte', () => {
    expect(punkt8).toMatch(/höchstens 10 Zeilen:\*\* Ergebnis, Datei des Berichts, offene Punkte/);
  });
  it('der Bericht trägt weiter die drei Absätze Annahmen, Nicht geprüft, Risiko', () => {
    for (const w of ['„Annahmen:“', '„Nicht geprüft:“', '„Risiko:“']) expect(punkt8).toContain(w);
  });
  it('der Koordinator liest die Datei auszugsweise', () => {
    expect(koordinator).toMatch(/auszugsweise aus seiner Datei/);
  });
});
