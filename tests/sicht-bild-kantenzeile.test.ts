/**
 * TEST-sicht-bild-kantenzeile (CR-GC-1211) — Kante als Zeile am Ausgangselement.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtZeichnen } from '../src/projections/sicht-zeichnen.js';
import { befund, el, gruppe, klassen, kt, lies } from './helpers/sicht-befund.js';

const kanten = (g: ReturnType<typeof gruppe>) => g.kinder.filter((n) => n.name === 'text' && klassen(n).includes('sicht-kante')).map((t) => t.text);

describe('Kantenzeile', () => {
  const b = befund({
    elemente: [el('A', 'FUNC', 'Quelle'), el('B', 'FUNC', 'Ziel B'), el('C', 'FUNC', ''), el('K', 'REQ', 'Kind', { in: 'A' })],
    kanten: [kt('A', 'B', 'satisfy', ['k1', 'k2', 'k3']), kt('A', 'B', 'verify', ['k4']), kt('A', 'C', 'io', ['k5'])],
  });
  const w = lies(sichtZeichnen(b).svg);

  it('drei Kennungen: Pfeil, Name des Ziels, Mittelpunkt, Art, Malzeichen und 3, je ein Leerzeichen, nicht zwischen Malzeichen und 3', () => {
    expect(kanten(gruppe(w, 'A'))[0]).toBe('→ Ziel B · satisfy ×3');
  });
  it('eine Kennung endet nach der Art; zwei Kanten stehen in der Reihenfolge des Befunds; ein Ziel mit leerem Namen mit seiner Kennung', () => {
    expect(kanten(gruppe(w, 'A'))).toEqual(['→ Ziel B · satisfy ×3', '→ Ziel B · verify', '→ C · io']);
  });
  it('die Zeilen stehen in der Gruppe des Ausgangselements vor dessen Kindern, in keiner anderen', () => {
    const g = gruppe(w, 'A');
    const letzteKante = g.kinder.map((n) => klassen(n).includes('sicht-kante')).lastIndexOf(true);
    expect(letzteKante).toBeLessThan(g.kinder.findIndex((n) => n.name === 'g'));
    expect(kanten(gruppe(w, 'B'))).toEqual([]);
  });
});
