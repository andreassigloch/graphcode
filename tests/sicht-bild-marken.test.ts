/**
 * TEST-sicht-bild-marken (CR-GC-1211) — Abnahme Bild zeichnet die Marken aus.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { alle, befund, commit, eigeneTexte, el, gruppe, heute, klassen, kt, lies, mitKlasse } from './helpers/sicht-befund.js';

const marke = (g: ReturnType<typeof gruppe>) => eigeneTexte(g).filter((t) => klassen(t).includes('sicht-marke')).map((t) => t.text);

describe('zwei Stände ohne Vorschlag', () => {
  const b = befund({
    staende: [heute, commit],
    elemente: [
      el('n', 'FUNC', 'N', { marke: 'hinzugekommen' }),
      el('w', 'FUNC', 'W', { marke: 'weggefallen' }),
      el('g', 'FUNC', 'G', { marke: 'geaendert' }),
      el('u', 'FUNC', 'U'),
    ],
    kanten: [kt('u', 'n', 'x', ['k1'], 'hinzugekommen'), kt('u', 'w', 'y', ['k2'])],
  });
  const w = lies(sichtZeichnen(b).svg);

  it('hinzugekommen, weggefallen, geändert: data-marke mit dem Wert aus dem Befund und das Wort neu, entfällt, geändert im Text sicht-marke', () => {
    expect([gruppe(w, 'n').attrs['data-marke'], marke(gruppe(w, 'n'))]).toEqual(['hinzugekommen', ['neu']]);
    expect([gruppe(w, 'w').attrs['data-marke'], marke(gruppe(w, 'w'))]).toEqual(['weggefallen', ['entfällt']]);
    expect([gruppe(w, 'g').attrs['data-marke'], marke(gruppe(w, 'g'))]).toEqual(['geaendert', ['geändert']]);
  });
  it('die Kante: data-marke und das Wort neu am Ende ihres Texts nach einem Leerzeichen; Unverändertes hat weder Marke noch Wort', () => {
    const kanten = eigeneTexte(gruppe(w, 'u')).filter((t) => klassen(t).includes('sicht-kante'));
    expect(kanten[0].attrs['data-marke']).toBe('hinzugekommen');
    expect(kanten[0].text).toBe('→ N · x neu');
    expect('data-marke' in kanten[1].attrs).toBe(false);
    expect(kanten[1].text).toBe('→ W · y');
    expect('data-marke' in gruppe(w, 'u').attrs).toBe(false);
    expect(marke(gruppe(w, 'u'))).toEqual([]);
  });
  it('die Legende hat genau die drei Texte neu, entfällt, geändert in dieser Folge, auch wenn alles unverändert ist', () => {
    const texte = (l: ReturnType<typeof lies>) => mitKlasse(l, 'sicht-legende').map((g) => g.kinder.map((t) => t.text));
    expect(texte(w)).toEqual([['neu', 'entfällt', 'geändert']]);
    const still = lies(sichtZeichnen(befund({ staende: [heute, commit], elemente: [el('u', 'FUNC', 'U')] })).svg);
    expect(texte(still)).toEqual([['neu', 'entfällt', 'geändert']]);
  });
});

describe('Zählzeile', () => {
  const zaehl = (darunter: object | undefined, staende = [heute, commit]) => {
    const w = lies(sichtZeichnen(befund({ staende: staende as never, elemente: [el('z', 'FUNC', 'Z', { zusammengeklappt: true, darunter })] })).svg);
    return mitKlasse(w, 'sicht-zaehlung');
  };
  it('2 hinzugekommen und 1 geändert: Wortlaut 2 neu, 1 geändert, ohne data-marke', () => {
    const z = zaehl({ hinzugekommen: ['h1', 'h2'], weggefallen: [], geaendert: ['g1'] });
    expect(z.map((t) => t.text)).toEqual(['2 neu, 1 geändert']);
    expect('data-marke' in z[0].attrs).toBe(false);
  });
  it('alle drei Zähler: Folge neu, entfällt, geändert', () => {
    expect(zaehl({ hinzugekommen: ['h1', 'h2', 'h3'], weggefallen: ['w1', 'w2'], geaendert: ['g1'] }).map((t) => t.text)).toEqual(['3 neu, 2 entfällt, 1 geändert']);
  });
  it('dreimal 0 oder ohne Zählung: keine Zählzeile', () => {
    expect(zaehl({ hinzugekommen: [], weggefallen: [], geaendert: [] })).toHaveLength(0);
    expect(zaehl(undefined)).toHaveLength(0);
  });
});

describe('bei einem Stand', () => {
  it('kein data-marke, kein Text sicht-marke, keine Legende, auch bei einer Zählung ungleich null keine Zählzeile', () => {
    const w = lies(
      sichtZeichnen(
        befund({
          elemente: [el('a', 'FUNC', 'A', { marke: 'geaendert', zusammengeklappt: true, darunter: { hinzugekommen: ['h1', 'h2'], weggefallen: [], geaendert: [] } }), el('b', 'FUNC', 'B', { marke: 'hinzugekommen' })],
          kanten: [kt('a', 'b', 'x', ['k'], 'hinzugekommen')],
        }),
      ).svg,
    );
    expect(alle(w).filter((n) => 'data-marke' in n.attrs)).toHaveLength(0);
    expect(mitKlasse(w, 'sicht-marke')).toHaveLength(0);
    expect(mitKlasse(w, 'sicht-legende')).toHaveLength(0);
    expect(mitKlasse(w, 'sicht-zaehlung')).toHaveLength(0);
  });
});
