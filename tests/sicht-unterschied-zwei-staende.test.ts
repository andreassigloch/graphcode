/**
 * TEST-sicht-unterschied-zwei-staende (CR-GC-1210, CR-GC-1228) — Abnahme Unterschied zweier Stände.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core (sichtUnterschied) auf festen Ausschnitten.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtUnterschied } from '@sigloch/graph-api-core';
import { el, ka, stand, zu } from './helpers/sicht-ausschnitte.js';

const marken = (b: ReturnType<typeof sichtUnterschied>) => Object.fromEntries(b.elemente.map((e) => [e.uid, e.marke]));

describe('Unterschiedsrechnung: zwei Stände', () => {
  it('markiert ein Element je Fall: nur im zweiten, nur im ersten, anderer Prüfwert, umgebendes Element, Eltern, zusammengeklappt, sonst unverändert', () => {
    const alt = stand([
      el('alt'), el('inh'), el('in', { in: 'X' }), el('elt', { eltern: ['P'] }), el('zu'), el('gleich'), el('X'),
    ]);
    const neu = stand([
      el('neu'), el('inh', { inhalt: 'andere' }), el('in', { in: 'Y' }), el('elt', { eltern: ['Q'] }), zu('zu', []), el('gleich'), el('X'),
    ]);
    expect(marken(sichtUnterschied([alt, neu]))).toEqual({
      alt: 'weggefallen', neu: 'hinzugekommen', inh: 'geaendert', in: 'geaendert', elt: 'geaendert', zu: 'geaendert', gleich: 'unveraendert', X: 'unveraendert',
    });
  });

  it('markiert eine Kante je Fall: nur im zweiten, nur im ersten, andere Kennungen, sonst unverändert', () => {
    const alt = stand([], [ka('A', 'B'), ka('A', 'C'), ka('A', 'D', 'io', ['k1']), ka('A', 'E')]);
    const neu = stand([], [ka('A', 'B'), ka('A', 'F'), ka('A', 'D', 'io', ['k2']), ka('A', 'E')]);
    const b = sichtUnterschied([alt, neu]);
    expect(b.kanten.map((k) => [k.nach, k.marke])).toEqual([
      ['B', 'unveraendert'], ['C', 'weggefallen'], ['D', 'geaendert'], ['E', 'unveraendert'], ['F', 'hinzugekommen'],
    ]);
    expect(b.kanten.find((k) => k.nach === 'D')!.kennungen).toEqual(['k2']);
  });

  it('nennt ein Element, das einer liefert und der andere nur darunter führt, in beiden Richtungen geändert, mit den Werten des liefernden Stands', () => {
    const unten = stand([zu('Z', [['a', '1']])]);
    const selbst = stand([zu('Z', []), el('a', { name: 'geliefert', inhalt: '1' })]);
    for (const paar of [[unten, selbst], [selbst, unten]] as const) {
      expect(sichtUnterschied([...paar]).elemente.find((e) => e.uid === 'a')).toMatchObject({ marke: 'geaendert', name: 'geliefert' });
    }
  });

  it('trägt an einem in beiden Ständen gelieferten, umgehängten Element geändert und den Ort des zweiten Stands', () => {
    const b = sichtUnterschied([stand([el('P'), el('Q'), el('a', { in: 'P' })]), stand([el('P'), el('Q'), el('a', { in: 'Q' })])]);
    expect(b.elemente.find((e) => e.uid === 'a')).toMatchObject({ marke: 'geaendert', in: 'Q' });
  });

  it('nennt eine Kante, der im zweiten Stand nur ein Attribut fehlt, unverändert', () => {
    const mitGewicht = { ...ka('A', 'B'), weight: 3 };
    const b = sichtUnterschied([stand([], [mitGewicht]), stand([], [ka('A', 'B')])]);
    expect(b.kanten.map((k) => k.marke)).toEqual(['unveraendert']);
  });

  it('behandelt dieselben Eltern und Kennungen in anderer Reihenfolge als unverändert und nennt sie aufsteigend', () => {
    const alt = stand([el('A', { eltern: ['Q', 'P'] })], [ka('A', 'B', 'io', ['k2', 'k1'])]);
    const neu = stand([el('A', { eltern: ['P', 'Q'] })], [ka('A', 'B', 'io', ['k1', 'k2'])]);
    const b = sichtUnterschied([alt, neu]);
    expect(b.elemente[0]).toMatchObject({ marke: 'unveraendert', eltern: ['P', 'Q'] });
    expect(b.kanten[0]).toMatchObject({ marke: 'unveraendert', kennungen: ['k1', 'k2'] });
  });

  it('nennt ein zusammengeklapptes Element mit gleichem Prüfwert und einem geänderten Element unter ihm geändert', () => {
    const b = sichtUnterschied([stand([zu('Z', [['a', '1']])]), stand([zu('Z', [['a', '2']])])]);
    expect(b.elemente[0]).toMatchObject({ marke: 'geaendert', darunter: { hinzugekommen: [], weggefallen: [], geaendert: ['a'] } });
  });

  it('trägt am Weggefallenen den Namen des ersten, am Geänderten den des zweiten Stands, an der Kante die Kennungen des zweiten, und keinen Prüfwert', () => {
    const alt = stand([el('W', { name: 'alt-w' }), el('G', { name: 'alt-g' })], [ka('G', 'W', 'io', ['k1'])]);
    const neu = stand([el('G', { name: 'neu-g', inhalt: 'x' })], [ka('G', 'W', 'io', ['k2'])]);
    const b = sichtUnterschied([alt, neu]);
    expect(b.elemente.map((e) => e.name)).toEqual(['neu-g', 'alt-w']);
    expect(b.kanten[0]!.kennungen).toEqual(['k2']);
    for (const e of b.elemente) expect(e).not.toHaveProperty('inhalt');
  });

  it('nennt beide Stände mit der Basis zuerst, auch das Merkmal eines Vorschlags, und ordnet nach Codepunkt', () => {
    const alt = stand([el('b'), el('A')], [ka('b', 'A'), ka('A', 'b')], [], { name: 'Basis', art: 'commit' });
    const neu = stand([el('B'), el('a')], [ka('B', 'a')], [], { name: 'Idee', art: 'vorschlag', vorschlag: 'offen' });
    const b = sichtUnterschied([alt, neu]);
    expect(b.staende).toEqual([{ name: 'Basis', art: 'commit' }, { name: 'Idee', art: 'vorschlag', vorschlag: 'offen' }]);
    expect(b.elemente.map((e) => e.uid)).toEqual(['A', 'B', 'a', 'b']);
    expect(b.kanten.map((k) => `${k.von}>${k.nach}`)).toEqual(['A>b', 'B>a', 'b>A']);
  });
});
