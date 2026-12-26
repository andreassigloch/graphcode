/**
 * TEST-skill-bau-umsetzer-schreibt-modell (CR-GC-1193): der Umsetzer schreibt das Modell seines CR
 * selbst, im eigenen Arbeitsordner, erst mit dryRun, dann echt; der Koordinator schreibt keinen
 * Modellinhalt, prüft die Fehlerzahl gegen den Hauptzweig und hängt ein.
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

describe('CR-GC-1193: der Umsetzer schreibt das Modell, erst Trockenlauf', () => {
  it('der Umsetzer ruft graph_mutate mit skill se-bau, erst dryRun, dann echt', () => {
    expect(umsetzer).toMatch(/Schreibe das Modell deines CR selbst, im eigenen Arbeitsordner/);
    expect(umsetzer).toMatch(/`graph_mutate` mit `skill: "se-bau"`, erst mit `dryRun`, dann echt/);
  });
  it('der Umsetzer schreibt REQ- und TEST-Texte, Kanten, testRefs, relation-Kanten und den Vertragstest', () => {
    expect(umsetzer).toMatch(/REQ- und TEST-Texte[^.\n]*\n?[^.\n]*Kanten[^.\n]*`testRefs`[^.\n]*`relation`-Kanten des CR[^.\n]*Vertragstest/);
  });
  it('nach dem Schreiben liegt die Fehlerzahl nicht über der des Hauptzweigs; „Im Bau entschieden“ trägt der Umsetzer ein', () => {
    expect(umsetzer).toMatch(/`rules_get_violations`: Die Fehlerzahl liegt nicht über der des Hauptzweigs/);
    expect(umsetzer).toMatch(/selbst in „Im Bau entschieden“ der CR-Datei ein/);
  });
  it('der Umsetzer rollt nicht aus und veröffentlicht nicht', () => {
    expect(umsetzer).toMatch(/Kein Ausrollen, kein Veröffentlichen/);
  });
  it('der Koordinator schreibt keinen Modellinhalt, prüft die Fehlerzahl und hängt ein', () => {
    expect(koordinator).toMatch(/schreibt keinen Modellinhalt/);
    expect(koordinator).not.toMatch(/allein/);
    expect(koordinator).not.toMatch(/Agenten schreiben nichts/);
    expect(koordinator).toMatch(/Fehlerzahl von `rules_get_violations` nicht über der des Hauptzweigs/);
  });
  it('die Regeln zum Schreiben des Modells stehen nur beim Umsetzer', () => {
    for (const r of [/zählt die `graphVersion` weiter/, /`relation`-Kante eines CR zeigt nur auf/, /Nachweis, der ihr allein gehört/, /vor dem Löschzug `graph_impact`/, /`npm run verify:model:messen`/]) {
      expect(umsetzer, String(r)).toMatch(r);
      expect(koordinator, String(r)).not.toMatch(r);
    }
  });
});
