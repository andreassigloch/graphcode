/**
 * TEST-skill-bau-entscheidungen (CR-GC-977) — der Koordinator von se-bau durchsucht vor jeder Rückfrage
 * an den Auftraggeber die Abschnitte „Entscheidungen“ der CRs des Repos; steht die Antwort dort, gilt sie.
 *
 * Beleg (immo-infra, Auswertung von 47 Rückfragen im Bau): dieselbe Frage wurde am 18.11. und am 21.11.
 * gestellt; bei einem CR hielten zwei Sitzungen Verschiedenes fest.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const text = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-bau.md'), 'utf8');
const koordinator = text.split(/^## /m).find((t) => /^Koordinator/.test(t)) ?? '';

describe('TEST-skill-bau-entscheidungen (CR-GC-977)', () => {
  it('der Koordinator durchsucht vor jeder Rückfrage die Abschnitte „Entscheidungen“ der CRs des Repos', () => {
    expect(koordinator).toMatch(/Vor jeder Rückfrage an den Auftraggeber durchsuchst du die Abschnitte „Entscheidungen“ der CRs des Repos/);
    expect(koordinator).toMatch(/`docs\/cr\/open\/`, `docs\/cr\/done\/`/);
    expect(koordinator).toMatch(/steht die Antwort dort, gilt sie/);
  });

  it('die Suche steht vor dem Verweis auf die Tabelle, nach der der Koordinator fragt (CR-GC-1202)', () => {
    const suche = koordinator.indexOf('durchsuchst du die Abschnitte „Entscheidungen“');
    const faelle = koordinator.indexOf('Tabelle „Wer stellt ab, wer gibt frei“');
    expect(suche).toBeGreaterThan(-1);
    expect(faelle).toBeGreaterThan(suche);
  });
});
