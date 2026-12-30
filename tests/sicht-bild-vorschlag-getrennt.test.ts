/**
 * TEST-sicht-bild-vorschlag-getrennt (CR-GC-1211) — Abnahme Vorschlag steht getrennt.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { alle, befund, eigeneTexte, el, gruppe, heute, klassen, kt, lies, mitKlasse } from './helpers/sicht-befund.js';

const offen = { name: 'V', art: 'vorschlag', vorschlag: 'offen' } as const;
const uebernommen = { name: 'V', art: 'vorschlag', vorschlag: 'uebernommen' } as const;
const elemente = [
  el('n', 'FUNC', 'N', { marke: 'hinzugekommen' }),
  el('g', 'FUNC', 'G', { marke: 'geaendert' }),
  el('w', 'FUNC', 'W', { marke: 'weggefallen' }),
  el('u', 'FUNC', 'U'),
  el('z', 'FUNC', 'Z', { zusammengeklappt: true, darunter: { hinzugekommen: ['h1'], weggefallen: [], geaendert: ['g1', 'g2'] } }),
  el('z0', 'FUNC', 'Z0', { zusammengeklappt: true, darunter: { hinzugekommen: [], weggefallen: [], geaendert: [] } }),
];
const kanten = [kt('u', 'n', 'x', ['k'], 'hinzugekommen')];
const wort = (g: ReturnType<typeof gruppe>) => eigeneTexte(g).filter((t) => klassen(t).includes('sicht-marke')).map((t) => t.text);

describe('offener Vorschlag', () => {
  const w = lies(sichtZeichnen(befund({ staende: [heute, offen], elemente, kanten })).svg);

  it('hinzugekommen, geändert, weggefallen und die Kante tragen data-marke vorschlag und je das Wort neu, geändert, entfällt', () => {
    expect([gruppe(w, 'n').attrs['data-marke'], wort(gruppe(w, 'n'))]).toEqual(['vorschlag', ['neu']]);
    expect([gruppe(w, 'g').attrs['data-marke'], wort(gruppe(w, 'g'))]).toEqual(['vorschlag', ['geändert']]);
    expect([gruppe(w, 'w').attrs['data-marke'], wort(gruppe(w, 'w'))]).toEqual(['vorschlag', ['entfällt']]);
    const k = eigeneTexte(gruppe(w, 'u')).find((t) => klassen(t).includes('sicht-kante'))!;
    expect(k.attrs['data-marke']).toBe('vorschlag');
    expect(k.text.endsWith(' neu')).toBe(true);
  });
  it('Unverändertes trägt kein data-marke', () => {
    expect('data-marke' in gruppe(w, 'u').attrs).toBe(false);
    expect(wort(gruppe(w, 'u'))).toEqual([]);
  });
  it('die Zählzeile hat den Wortlaut wie ohne Vorschlag, kein data-marke und zusätzlich die Klasse sicht-vorschlag; bei dreimal 0 keine', () => {
    const z = eigeneTexte(gruppe(w, 'z')).filter((t) => klassen(t).includes('sicht-zaehlung'));
    expect(z.map((t) => t.text)).toEqual(['1 neu, 2 geändert']);
    expect(klassen(z[0])).toContain('sicht-vorschlag');
    expect('data-marke' in z[0].attrs).toBe(false);
    expect(eigeneTexte(gruppe(w, 'z0')).filter((t) => klassen(t).includes('sicht-zaehlung'))).toHaveLength(0);
  });
  it('die Legende hat genau den einen Text Vorschlag, auch wenn alles unverändert ist', () => {
    const leg = (l: ReturnType<typeof lies>) => mitKlasse(l, 'sicht-legende').map((g) => g.kinder.map((t) => t.text));
    expect(leg(w)).toEqual([['Vorschlag']]);
    expect(leg(lies(sichtZeichnen(befund({ staende: [heute, offen], elemente: [el('u', 'FUNC', 'U')] })).svg))).toEqual([['Vorschlag']]);
  });
  it('zwischen dem letzten Kopf und der Legende steht der Text sicht-hinweis Vorschlag, nicht im Modell', () => {
    const folge = w.kinder.map((n) => klassen(n)[0]);
    expect(folge.slice(0, 4)).toEqual(['sicht-kopf', 'sicht-kopf', 'sicht-hinweis', 'sicht-legende']);
    expect(mitKlasse(w, 'sicht-hinweis').map((t) => t.text)).toEqual(['Vorschlag, nicht im Modell']);
  });
});

describe('übernommener Vorschlag', () => {
  const w = lies(sichtZeichnen(befund({ staende: [heute, uebernommen], elemente, kanten })).svg);
  it('der Hinweis lautet Vorschlag ist übernommen, kein Element trägt data-marke vorschlag, Marken und Legende sind wie bei zwei Ständen', () => {
    expect(mitKlasse(w, 'sicht-hinweis').map((t) => t.text)).toEqual(['Vorschlag ist übernommen']);
    expect(alle(w).filter((n) => n.attrs['data-marke'] === 'vorschlag')).toHaveLength(0);
    expect(gruppe(w, 'n').attrs['data-marke']).toBe('hinzugekommen');
    expect(mitKlasse(w, 'sicht-legende').map((g) => g.kinder.map((t) => t.text))).toEqual([['neu', 'entfällt', 'geändert']]);
    expect(mitKlasse(w, 'sicht-zaehlung').every((t) => !klassen(t).includes('sicht-vorschlag'))).toBe(true);
  });
});
