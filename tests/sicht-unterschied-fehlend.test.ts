/**
 * TEST-sicht-unterschied-fehlend (CR-GC-1210) — Fehlend nur bei Fehlen in jedem Stand.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core (sichtUnterschied) auf festen Ausschnitten.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtUnterschied } from '@sigloch/graph-api-core';
import { el, stand } from './helpers/sicht-ausschnitte.js';

describe('Unterschiedsrechnung: fehlend', () => {
  it('nennt Kennungen, die beiden Ständen fehlen, aufsteigend, auch bei anderer Reihenfolge', () => {
    const b = sichtUnterschied([stand([], [], ['Z', 'A']), stand([], [], ['A', 'Z'])]);
    expect(b.fehlend).toEqual(['A', 'Z']);
  });

  it('nennt eine Kennung, die nur dem ersten fehlt, nicht, und zeigt sie als hinzugekommenes Element', () => {
    const b = sichtUnterschied([stand([], [], ['N']), stand([el('N')], [], [])]);
    expect(b.fehlend).toEqual([]);
    expect(b.elemente.map((e) => [e.uid, e.marke])).toEqual([['N', 'hinzugekommen']]);
  });

  it('nennt bei einem einzelnen Ausschnitt dessen fehlende Kennungen', () => {
    expect(sichtUnterschied([stand([], [], ['B', 'A'])]).fehlend).toEqual(['A', 'B']);
  });
});
