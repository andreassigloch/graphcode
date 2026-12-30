/**
 * TEST-sicht-ausschnitt-nennt-fehlendes (CR-GC-1209) — Ausschnitt nennt Fehlendes.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core am eingefrorenen echten Modell (Snapshot 2026-12-23):
 * Kennungen, die der Stand nicht kennt, stehen aufsteigend und einmal in `fehlend`, der übrige Ausschnitt bleibt gleich.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { COMPOSE, modell, rechne } from './helpers/sicht-modell.js';

describe('Ausschnittsrechnung: nennt Fehlendes', () => {
  it('nennt unbekannte Kennungen unter den gezeigten und den zusammengeklappten Elementen aufsteigend und einmal, ohne den übrigen Ausschnitt zu ändern', () => {
    const rein = { elemente: ['FUNC-evaluate-rules', 'FCHAIN-apply-gate'], zusammengeklappt: ['FUNC-block-gate'], verschachtelung: [COMPOSE] };
    const ohne = rechne(modell(), rein);
    const mit = rechne(modell(), {
      ...rein,
      elemente: [...rein.elemente, 'FUNC-gibt-es-nicht', 'ACTOR-fehlt', 'FUNC-gibt-es-nicht'],
      zusammengeklappt: [...rein.zusammengeklappt, 'MOD-fehlt'],
      kantenarten: ['gibt-es-nicht'],
    });
    expect(ohne.fehlend).toEqual([]);
    expect(mit.fehlend).toEqual(['ACTOR-fehlt', 'FUNC-gibt-es-nicht', 'MOD-fehlt']);
    expect(mit.elemente).toEqual(ohne.elemente);
  });
});
