/**
 * TEST-sicht-bild-eingabe (CR-GC-1211) — Zeichner prüft seine Eingabe.
 *
 * Jeder Verstoß gegen den Vertrag des Befunds und jeder Fall, den der Vertrag nicht ausdrückt, lässt den Zeichner
 * werfen; kein Bild entsteht. Der Befund bleibt unverändert. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { befund, commit, el, heute, kt, lies, gruppe } from './helpers/sicht-befund.js';

const zwei = [heute, commit];
const a = el('A', 'MOD', 'A');
const b = el('B', 'FUNC', 'B');

describe('Zeichner wirft bei verletzter Eingabe', () => {
  const faelle: Array<[string, unknown]> = [
    ['ohne Stand', befund({ staende: [] })],
    ['Vorschlagsstand ohne offen oder übernommen', befund({ staende: [heute, { name: 'V', art: 'vorschlag' }] as never })],
    ['Vorschlag als erster Stand', befund({ staende: [{ name: 'V', art: 'vorschlag', vorschlag: 'offen' }, heute] as never })],
    ['dieselbe Kennung in zwei Elementen', befund({ elemente: [a, { ...a, name: 'zweites' }] })],
    ['dieselbe Kante zweimal', befund({ elemente: [a, b], kanten: [kt('A', 'B', 'x', ['k1']), kt('A', 'B', 'x', ['k2'])] })],
    ['umgebendes Element, das kein Element des Befunds ist', befund({ elemente: [el('A', 'MOD', 'A', { in: 'ZZ' })] })],
    ['Elternteil, das kein Element des Befunds ist', befund({ elemente: [el('A', 'MOD', 'A', { eltern: ['ZZ'] })] })],
    ['Quelle einer Kante ohne Element', befund({ elemente: [b], kanten: [kt('ZZ', 'B', 'x', ['k'])] })],
    ['Ziel einer Kante ohne Element', befund({ elemente: [a], kanten: [kt('A', 'ZZ', 'x', ['k'])] })],
    ['zwei Elemente, die einander umgeben', befund({ elemente: [el('A', 'MOD', 'A', { in: 'B' }), el('B', 'MOD', 'B', { in: 'A' })] })],
    ['Element, das in sich selbst liegt', befund({ elemente: [el('A', 'MOD', 'A', { in: 'A' })] })],
    ['Element als eigenes Elternteil', befund({ elemente: [el('A', 'MOD', 'A', { eltern: ['A'] })] })],
    ['Kennung als Element und als fehlend', befund({ elemente: [a], fehlend: ['A'] })],
    ['doppelte Kennung in den Eltern', befund({ elemente: [a, b, el('C', 'FUNC', 'C', { eltern: ['A', 'A'] })] })],
    ['doppelte Kennung in den Kennungen einer Kante', befund({ elemente: [a, b], kanten: [kt('A', 'B', 'x', ['k', 'k'])] })],
    ['doppelte Kennung in der Liste der fehlenden', befund({ fehlend: ['F', 'F'] })],
  ];
  for (const [name, eingabe] of faelle) {
    it(name, () => {
      expect(() => sichtZeichnen(eingabe)).toThrow();
    });
  }

  it('ein Befund, der kein Befund ist, wirft', () => {
    expect(() => sichtZeichnen(undefined)).toThrow();
    expect(() => sichtZeichnen({ staende: 'x' })).toThrow();
  });

  it('Gegenprobe: derselbe Befund ohne den Verstoß wird gezeichnet', () => {
    expect(sichtZeichnen(befund({ elemente: [a, b], kanten: [kt('A', 'B', 'x', ['k'])], fehlend: ['F'] })).svg.startsWith('<svg')).toBe(true);
  });
});

describe('Zeichner nimmt, was der Vertrag zulässt', () => {
  it('ein weggefallenes Element in einem zusammengeklappten Element steht in dessen Gruppe', () => {
    const b2 = befund({
      staende: zwei,
      elemente: [
        el('A', 'FUNC', 'A', { zusammengeklappt: true, darunter: { hinzugekommen: [], weggefallen: ['w1'], geaendert: [] } }),
        el('W', 'REQ', 'W', { in: 'A', marke: 'weggefallen' }),
      ],
    });
    const wurzel = lies(sichtZeichnen(b2).svg);
    expect(gruppe(gruppe(wurzel, 'A'), 'W').attrs['data-marke']).toBe('weggefallen');
  });

  it('Elemente ohne Angabe der Eltern ergeben dasselbe Bild wie mit leeren Eltern', () => {
    const mit = befund({ elemente: [a, b] });
    const ohne = { ...mit, elemente: mit.elemente.map(({ eltern: _e, ...rest }) => rest) };
    expect(sichtZeichnen(ohne).svg).toBe(sichtZeichnen(mit).svg);
  });

  it('der Befund ist nach dem Lauf gleich seiner Kopie von vorher', () => {
    const b3 = befund({ staende: zwei, elemente: [a, el('B', 'FUNC', 'B', { in: 'A', marke: 'geaendert' })], kanten: [kt('A', 'B', 'x', ['k'], 'hinzugekommen')], fehlend: ['F'] });
    const vorher = structuredClone(b3);
    sichtZeichnen(b3);
    expect(b3).toEqual(vorher);
  });
});
