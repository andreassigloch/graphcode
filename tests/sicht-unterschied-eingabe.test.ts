/**
 * TEST-sicht-unterschied-eingabe (CR-GC-1210) — Unterschiedsrechnung prüft ihre Eingabe.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core (sichtUnterschied) auf festen Ausschnitten.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtUnterschied } from '@sigloch/graph-api-core';
import { el, ka, stand, zu } from './helpers/sicht-ausschnitte.js';

describe('Unterschiedsrechnung: prüft ihre Eingabe', () => {
  it('wirft bei leerer Liste, drei Ausschnitten, fehlendem Prüfwert und einem Vorschlag als erstem', () => {
    expect(() => sichtUnterschied([])).toThrow();
    expect(() => sichtUnterschied([stand(), stand(), stand()])).toThrow();
    expect(() => sichtUnterschied([stand([{ ...el('A'), inhalt: undefined } as never])])).toThrow();
    expect(() => sichtUnterschied([stand([], [], [], { name: 'V', art: 'vorschlag', vorschlag: 'offen' } as never)])).toThrow();
  });

  it('wirft bei doppeltem Element, doppelter Kante und einer Kennung als Element und zugleich fehlend', () => {
    expect(() => sichtUnterschied([stand([el('A'), el('A')])])).toThrow();
    expect(() => sichtUnterschied([stand([], [ka('A', 'B'), ka('A', 'B', 'io', ['anders'])])])).toThrow();
    expect(() => sichtUnterschied([stand([el('A')], [], ['A'])])).toThrow();
  });

  it('wirft bei einer Liste darunter an einem nicht zusammengeklappten Element, bei doppeltem Eintrag darin und bei einem Element des Ausschnitts darin', () => {
    expect(() => sichtUnterschied([stand([el('A', { darunter: [{ uid: 'x', inhalt: '1' }] })])])).toThrow();
    expect(() => sichtUnterschied([stand([zu('A', [['x', '1'], ['x', '2']])])])).toThrow();
    expect(() => sichtUnterschied([stand([zu('A', [['B', '1']]), el('B')])])).toThrow();
  });

  it('wirft nicht bei einem umgebenden Element, das kein Element des Ausschnitts ist, und lässt die Eingabe unverändert', () => {
    const eingabe = [stand([el('A', { in: 'Fremd' })]), stand([zu('A', [['x', '1']], { in: 'Fremd' })])];
    const kopie = structuredClone(eingabe);
    expect(() => sichtUnterschied(eingabe)).not.toThrow();
    expect(eingabe).toEqual(kopie);
  });
});
