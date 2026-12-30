/**
 * TEST-sicht-zeichnen-bild (CR-GC-1211) — Integrationstest FLOW-sicht-zeichnen-bild.
 *
 * Die Antwort des Zeichners ist ein Bild nach SichtBildSchema aus @sigloch/graph-api-core: SVG-Text, Stände,
 * fehlende Kennungen. Durch die echte Funktion; das SVG ist wohlgeformtes XML. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { SichtBildSchema } from '@sigloch/graph-api-core';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { befund, commit, el, heute, kt, lies } from './helpers/sicht-befund.js';

describe('FLOW-sicht-zeichnen-bild', () => {
  const eingaben = [
    befund(),
    befund({ elemente: [el('A', 'MOD', 'A')], fehlend: ['F'] }),
    befund({ staende: [heute, commit], elemente: [el('A', 'MOD', 'A', { marke: 'weggefallen' }), el('B', 'FUNC', 'B', { in: 'A' })], kanten: [kt('A', 'B', 'x', ['k'])] }),
    befund({ staende: [heute, { name: 'V', art: 'vorschlag', vorschlag: 'uebernommen' }] as never }),
  ];
  for (const [i, eingabe] of eingaben.entries()) {
    it(`Fall ${i}: das Bild besteht SichtBildSchema und sein SVG ist wohlgeformt`, () => {
      const bild = sichtZeichnen(eingabe);
      expect(SichtBildSchema.safeParse(bild).success).toBe(true);
      expect(lies(bild.svg).name).toBe('svg');
      expect(bild.staende).toEqual(eingabe.staende);
      expect(bild.fehlend).toEqual(eingabe.fehlend);
    });
  }
  it('das Bild trägt nichts außer svg, staende und fehlend', () => {
    expect(Object.keys(sichtZeichnen(befund())).sort()).toEqual(['fehlend', 'staende', 'svg']);
  });
});
