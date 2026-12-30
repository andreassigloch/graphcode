/**
 * TEST-sicht-bild-kennung (CR-GC-1211) — Abnahme Bild trägt die Kennungen.
 *
 * Das SVG wird als XML gelesen (strenger Leser in tests/helpers/sicht-befund.ts, wirft bei Nicht-Wohlgeformtem).
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { alle, befund, commit, el, gruppe, heute, kt, lies } from './helpers/sicht-befund.js';

describe('data-kennung und data-kennungen', () => {
  it('jede Elementgruppe trägt data-kennung gleich ihrer Kennung; die Kante data-kennungen als JSON genau die Kennungen, auch mit Leerzeichen und Pfeil', () => {
    const kennungen = ['A -satisfy-> B', 'C -satisfy-> B'];
    const w = lies(sichtZeichnen(befund({ elemente: [el('A', 'FUNC', 'A'), el('B', 'REQ', 'B')], kanten: [kt('A', 'B', 'satisfy', kennungen)] })).svg);
    expect(gruppe(w, 'A').attrs['data-kennung']).toBe('A');
    const t = alle(w).find((n) => 'data-kennungen' in n.attrs)!;
    expect(JSON.parse(t.attrs['data-kennungen'])).toEqual(kennungen);
  });

  it('ein Name mit &, spitzen Klammern und Anführungszeichen steht nach dem Parsen unverändert im Text', () => {
    const name = `a & b <c> "d" 'e'`;
    const w = lies(sichtZeichnen(befund({ elemente: [el('A', 'FUNC', name)] })).svg);
    expect(gruppe(w, 'A').kinder.find((n) => n.name === 'text')!.text).toBe(name);
  });

  it('das Steuerzeichen U+0001 ergibt wohlgeformtes XML mit U+FFFD, im Namen wie in einer Kantenkennung der JSON-Liste', () => {
    const w = lies(sichtZeichnen(befund({ elemente: [el('A', 'FUNC', 'x\u0001y'), el('B', 'REQ', 'B')], kanten: [kt('A', 'B', 'v', ['k\u0001'])] })).svg);
    expect(gruppe(w, 'A').kinder.find((n) => n.name === 'text')!.text).toBe('x\uFFFDy');
    const t = alle(w).find((n) => 'data-kennungen' in n.attrs)!;
    expect(JSON.parse(t.attrs['data-kennungen'])).toEqual(['k\uFFFD']);
  });

  it('ein einzelner Surrogat und U+FFFE werden ersetzt, ein Zeichen außerhalb der Grundebene bleibt', () => {
    const w = lies(sichtZeichnen(befund({ elemente: [el('A', 'FUNC', '\uD800\uFFFE😀')] })).svg);
    expect(gruppe(w, 'A').kinder.find((n) => n.name === 'text')!.text).toBe('\uFFFD\uFFFD😀');
  });

  it('Element mit Eltern, Legende, Zählung und fehlende Kennungen: genau so viele Träger von data-kennung wie Elemente und von data-kennungen wie Kanten', () => {
    const b = befund({
      staende: [heute, commit],
      elemente: [
        el('A', 'FUNC', 'A', { zusammengeklappt: true, darunter: { hinzugekommen: ['h1'], weggefallen: [], geaendert: [] } }),
        el('B', 'REQ', 'B', { eltern: ['A'] }),
        el('C', 'REQ', 'C', { in: 'A', marke: 'hinzugekommen' }),
      ],
      kanten: [kt('A', 'B', 'x', ['k1', 'k2']), kt('B', 'C', 'y', ['k3'], 'hinzugekommen')],
      fehlend: ['F1', 'F2'],
    });
    const w = lies(sichtZeichnen(b).svg);
    expect(alle(w).filter((n) => 'data-kennung' in n.attrs)).toHaveLength(3);
    expect(alle(w).filter((n) => 'data-kennungen' in n.attrs)).toHaveLength(2);
    for (const n of alle(w).filter((x) => x.name === 'text' && !('data-kennungen' in x.attrs))) expect('data-kennung' in n.attrs).toBe(false);
  });
});
