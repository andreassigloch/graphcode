/**
 * CR-GC-1202 — se-bau nennt die Fälle, in denen der Koordinator den Auftraggeber fragt, nicht selbst:
 * die Liste steht einmal, in der Tabelle „Wer stellt ab, wer gibt frei“ (bok ITEM-UND-CR.md, BOK-CR-136).
 * Einen Vertrag im Modell entscheidet die Sitzung und meldet ihn (FAQ headless-keine-rueckfrage, Variante 6).
 *
 * TEST-skill-bau-frage-tabelle
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const text = readFileSync(join(__dirname, '..', '.claude', 'commands', 'se-bau.md'), 'utf8');
const koordinator = text.split(/^## /m).find((t) => /^Koordinator/.test(t)) ?? '';
const punkt5 = koordinator.slice(koordinator.indexOf('5. **Eine Rückfrage'), koordinator.indexOf('6. **Lies den Bericht'));

describe('se-bau: Frage-Fälle stehen in der Tabelle, nicht im Skill (CR-GC-1202)', () => {
  it('Punkt 5 verweist auf die Tabelle „Wer stellt ab, wer gibt frei“ in ITEM-UND-CR.md', () => {
    expect(punkt5.length).toBeGreaterThan(500);
    expect(punkt5).toMatch(/Tabelle „Wer stellt ab, wer gibt frei“ in `bok\/docs\/governance\/ITEM-UND-CR\.md`/);
  });
  it('Punkt 5 zählt die Fälle nicht selbst auf', () => {
    expect(punkt5).not.toMatch(/nur in vier Fällen/);
    expect(punkt5).not.toMatch(/Vertrag, den der CR nicht nennt/);
    expect(punkt5).not.toMatch(/kostenpflichtiger Live-Aufruf/);
    expect(punkt5).not.toMatch(/nicht umkehrbar/);
  });
  it('einen Vertrag im Modell entscheidet die Sitzung selbst und meldet ihn in „Im Bau entschieden“', () => {
    expect(punkt5).toMatch(/Einen Vertrag im Modell \(SCHEMA, FLOW\) entscheidest du selbst und meldest ihn in „Im Bau entschieden“/);
  });
  it('die Suche in „Entscheidungen“ steht weiter vor dem Verweis', () => {
    const suche = punkt5.indexOf('durchsuchst du die Abschnitte „Entscheidungen“');
    expect(suche).toBeGreaterThan(-1);
    expect(punkt5.indexOf('Tabelle „Wer stellt ab')).toBeGreaterThan(suche);
  });
});
