/**
 * TEST-sicht-unterschied-darunter (CR-GC-1210, CR-GC-1228) — Kennungen unter zusammengeklapptem Element.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core (sichtUnterschied) auf festen Ausschnitten.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtUnterschied } from '@sigloch/graph-api-core';
import { el, ka, stand, zu } from './helpers/sicht-ausschnitte.js';

const listen = (b: ReturnType<typeof sichtUnterschied>, uid: string) => b.elemente.find((e) => e.uid === uid)?.darunter;
const darunter = (hinzugekommen: string[] = [], weggefallen: string[] = [], geaendert: string[] = []) => ({ hinzugekommen, weggefallen, geaendert });

describe('Unterschiedsrechnung: Kennungen darunter', () => {
  it('nennt zwei hinzugekommene, ein geändertes und ein gelöschtes aufsteigend; ohne Unterschied drei leere Listen', () => {
    const alt = stand([zu('Z', [['a', '1'], ['b', '1'], ['c', '1']]), zu('Y', [['y', '1']])]);
    const neu = stand([zu('Z', [['n2', '1'], ['b', '2'], ['n1', '1'], ['a', '1']]), zu('Y', [['y', '1']])]);
    const b = sichtUnterschied([alt, neu]);
    expect(listen(b, 'Z')).toEqual(darunter(['n1', 'n2'], ['c'], ['b']));
    expect(listen(b, 'Y')).toEqual(darunter());
  });

  it('nennt an einem hinzugekommenen Element die neuen als hinzugekommen und ein vorher geführtes als geändert', () => {
    const b = sichtUnterschied([stand([el('a', { inhalt: '1' })]), stand([zu('Z', [['a', '1'], ['n', '1']])])]);
    expect(listen(b, 'Z')).toEqual(darunter(['n'], [], ['a']));
  });

  it('nennt an einem weggefallenen Element die gelöschten als weggefallen und ein weiter geführtes als geändert', () => {
    const b = sichtUnterschied([stand([zu('Z', [['a', '1'], ['w', '1']])]), stand([el('a', { inhalt: '1' })])]);
    expect(listen(b, 'Z')).toEqual(darunter([], ['w'], ['a']));
  });

  it('nennt ein unverändert von einem zusammengeklappten unter ein anderes gewechseltes Element bei beiden nur als geändert', () => {
    const b = sichtUnterschied([stand([zu('Z1', [['a', '1']]), zu('Z2', [])]), stand([zu('Z1', []), zu('Z2', [['a', '1']])])]);
    expect(listen(b, 'Z1')).toEqual(darunter([], [], ['a']));
    expect(listen(b, 'Z2')).toEqual(darunter([], [], ['a']));
  });

  it('nennt den Wechsel zwischen selbst geliefert und darunter in beiden Richtungen als geändert', () => {
    const unten = stand([zu('Z', [['a', '1']])]);
    const selbst = stand([zu('Z', []), el('a', { inhalt: '1' })]);
    expect(listen(sichtUnterschied([unten, selbst]), 'Z')).toEqual(darunter([], [], ['a']));
    expect(listen(sichtUnterschied([selbst, unten]), 'Z')).toEqual(darunter([], [], ['a']));
  });

  it('nennt ein Element, das an eine nicht geführte Stelle wechselt, als weggefallen', () => {
    // Der zweite Ausschnitt liefert die neue Stelle nicht und nennt das Element nirgends.
    const b = sichtUnterschied([stand([zu('Z', [['a', '1']])]), stand([zu('Z', [])])]);
    expect(listen(b, 'Z')).toEqual(darunter([], ['a']));
  });

  it('nennt ein in beiden Ständen selbst geliefertes Element in keiner Liste, auch wenn es darunter liegt und geändert ist', () => {
    const b = sichtUnterschied([stand([zu('Z', []), el('a', { in: 'Z', inhalt: '1' })]), stand([zu('Z', []), el('a', { in: 'Z', inhalt: '2' })])]);
    expect(listen(b, 'Z')).toEqual(darunter());
  });

  it('ändert keine Liste bei anderen Kanten unter dem Element', () => {
    const alt = stand([zu('Z', [['a', '1'], ['b', '1']])], [ka('Z', 'Z')]);
    const neu = stand([zu('Z', [['a', '1'], ['b', '1']])], [ka('Z', 'Z', 'io', ['anders'])]);
    expect(listen(sichtUnterschied([alt, neu]), 'Z')).toEqual(darunter());
  });

  it('setzt keine Listen an einem nur im ersten Stand zusammengeklappten und an einem nicht zusammengeklappten Element', () => {
    expect(listen(sichtUnterschied([stand([zu('Z', [['a', '1']])]), stand([el('Z')])]), 'Z')).toBeUndefined();
    expect(listen(sichtUnterschied([stand([el('Z')]), stand([el('Z')])]), 'Z')).toBeUndefined();
  });
});
