/**
 * TEST-sicht-unterschied-ein-stand (CR-GC-1210) — Ein Stand ergibt nur Unverändertes.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core (sichtUnterschied) auf festen Ausschnitten.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtUnterschied } from '@sigloch/graph-api-core';
import { el, ka, stand, zu } from './helpers/sicht-ausschnitte.js';

describe('Unterschiedsrechnung: ein Stand', () => {
  it('liefert jedes Element und jede Kante unverändert, übernimmt die Angabe des Stands und setzt keine Zählung', () => {
    const a = stand([el('A'), zu('B', [['B1', 'x']])], [ka('A', 'B')], ['X'], { name: 'Gestern', art: 'commit' });
    const b = sichtUnterschied([a]);
    expect(b.staende).toEqual([{ name: 'Gestern', art: 'commit' }]);
    expect(b.elemente.map((e) => e.marke)).toEqual(['unveraendert', 'unveraendert']);
    expect(b.kanten.map((k) => k.marke)).toEqual(['unveraendert']);
    for (const e of b.elemente) {
      expect(e.darunter).toBeUndefined();
      expect(e).not.toHaveProperty('inhalt');
    }
    expect(b.fehlend).toEqual(['X']);
  });

  it('ordnet Elemente, Kanten, Eltern und Kennungen aufsteigend und ohne Doppelte', () => {
    const a = stand(
      [el('B', { eltern: ['Q', 'P', 'P'] }), el('A')],
      [ka('B', 'A', 'io', ['k2', 'k1', 'k1']), ka('A', 'B')],
    );
    const b = sichtUnterschied([a]);
    expect(b.elemente.map((e) => e.uid)).toEqual(['A', 'B']);
    expect(b.elemente[1]!.eltern).toEqual(['P', 'Q']);
    expect(b.kanten.map((k) => k.von)).toEqual(['A', 'B']);
    expect(b.kanten[1]!.kennungen).toEqual(['k1', 'k2']);
  });
});
