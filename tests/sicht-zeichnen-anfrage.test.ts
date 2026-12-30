/**
 * TEST-sicht-zeichnen-anfrage (CR-GC-1211) — Integrationstest FLOW-sicht-zeichnen-anfrage.
 *
 * Die Anfrage an den Zeichner ist ein Befund nach SichtBefundSchema aus @sigloch/graph-api-core. Je Fall ein Befund,
 * der das Schema besteht, durch die echte Funktion; ein Befund außerhalb des Schemas wirft. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { SichtBefundSchema } from '@sigloch/graph-api-core';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { befund, commit, el, heute, kt } from './helpers/sicht-befund.js';

describe('FLOW-sicht-zeichnen-anfrage', () => {
  const faelle: Array<[string, unknown]> = [
    ['ein Stand, ein Element', befund({ elemente: [el('A', 'MOD', 'A')] })],
    [
      'zwei Stände mit Marken, Kante und Zählung',
      befund({
        staende: [heute, commit],
        elemente: [el('A', 'FUNC', 'A', { zusammengeklappt: true, marke: 'geaendert', darunter: { hinzugekommen: ['h1'], weggefallen: ['w1'], geaendert: [] } }), el('B', 'REQ', 'B', { marke: 'hinzugekommen' })],
        kanten: [kt('A', 'B', 'satisfy', ['A -satisfy-> B'], 'hinzugekommen')],
        fehlend: ['X'],
      }),
    ],
    ['Vorschlag als zweiter Stand', befund({ staende: [heute, { name: 'V', art: 'vorschlag', vorschlag: 'offen' }] as never })],
  ];
  for (const [name, eingabe] of faelle) {
    it(`angenommen: ${name}`, () => {
      expect(SichtBefundSchema.safeParse(eingabe).success).toBe(true);
      expect(sichtZeichnen(eingabe).svg.startsWith('<svg')).toBe(true);
    });
  }
  it('abgewiesen: außerhalb des Schemas (ohne Stände, Element ohne Kennung, Kante ohne Kennungen)', () => {
    for (const falsch of [
      befund({ staende: [] }),
      befund({ elemente: [el('', 'MOD', 'A')] }),
      befund({ elemente: [el('A', 'MOD', 'A'), el('B', 'MOD', 'B')], kanten: [kt('A', 'B', 'x', [])] }),
    ]) {
      expect(SichtBefundSchema.safeParse(falsch).success).toBe(false);
      expect(() => sichtZeichnen(falsch)).toThrow();
    }
  });
});
