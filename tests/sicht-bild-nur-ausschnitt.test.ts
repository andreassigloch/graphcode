/**
 * TEST-sicht-bild-nur-ausschnitt (CR-GC-1211) — Abnahme Bild zeigt genau den Ausschnitt.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { alle, befund, commit, el, gruppe, heute, klassen, kt, lies } from './helpers/sicht-befund.js';

const b = befund({
  staende: [heute, { name: 'V', art: 'vorschlag', vorschlag: 'offen' }] as never,
  elemente: [
    el('a', 'MOD', 'A'),
    el('a1', 'FUNC', 'A1', { in: 'a' }),
    el('a2', 'FUNC', 'A2', { in: 'a' }),
    el('b', 'MOD', 'B'),
    el('b1', 'FUNC', 'B1', { in: 'b' }),
  ],
  kanten: [kt('a1', 'b1', 'x', ['k1', 'k2']), kt('a2', 'b', 'y', ['k3'])],
  fehlend: ['F'],
});

describe('genau der Ausschnitt', () => {
  const svg = sichtZeichnen(b).svg;
  const w = lies(svg);
  it('je Element und je Kante genau ein Träger von data-kennung oder data-kennungen und keiner mehr', () => {
    expect(alle(w).filter((n) => 'data-kennung' in n.attrs).map((n) => n.attrs['data-kennung'])).toEqual(['a', 'a1', 'a2', 'b', 'b1']);
    expect(alle(w).filter((n) => 'data-kennungen' in n.attrs)).toHaveLength(2);
  });
  it('ein Element mit umgebendem Element liegt innerhalb der Gruppe seines Rahmens; oberste Ebene und Rahmen in der Reihenfolge des Befunds', () => {
    const a = gruppe(w, 'a');
    expect(a.kinder.filter((n) => n.name === 'g').map((n) => n.attrs['data-kennung'])).toEqual(['a1', 'a2']);
    expect(w.kinder.filter((n) => n.name === 'g' && 'data-kennung' in n.attrs).map((n) => n.attrs['data-kennung'])).toEqual(['a', 'b']);
  });
  it('Kopf, Hinweis, Legende, Elemente der obersten Ebene und die Gruppe sicht-fehlend stehen in dieser Folge', () => {
    const folge = w.kinder.map((n) => (n.name === 'g' && 'data-kennung' in n.attrs ? 'element' : klassen(n)[0]));
    expect(folge).toEqual(['sicht-kopf', 'sicht-kopf', 'sicht-hinweis', 'sicht-legende', 'element', 'element', 'sicht-fehlend']);
  });
  it('zwei Läufe mit demselben Befund ergeben denselben Text', () => {
    expect(sichtZeichnen(structuredClone(b)).svg).toBe(svg);
    expect(sichtZeichnen(befund({ staende: [heute, commit] })).svg).toBe(sichtZeichnen(befund({ staende: [heute, commit] })).svg);
  });
});
