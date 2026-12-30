/**
 * TEST-sicht-unterschied-darunter (CR-GC-1210) — Zählung unter zusammengeklapptem Element.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core (sichtUnterschied) auf festen Ausschnitten.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtUnterschied } from '@sigloch/graph-api-core';
import { el, ka, stand, zu } from './helpers/sicht-ausschnitte.js';

const zaehlung = (b: ReturnType<typeof sichtUnterschied>, uid: string) => b.elemente.find((e) => e.uid === uid)?.darunter;

describe('Unterschiedsrechnung: Zählung darunter', () => {
  it('zählt 2 hinzugekommen, 1 geändert, 1 weggefallen; ohne Unterschied dreimal 0', () => {
    const alt = stand([zu('Z', [['a', '1'], ['b', '1'], ['c', '1']]), zu('Y', [['y', '1']])]);
    const neu = stand([zu('Z', [['a', '1'], ['b', '2'], ['n1', '1'], ['n2', '1']]), zu('Y', [['y', '1']])]);
    const b = sichtUnterschied([alt, neu]);
    expect(zaehlung(b, 'Z')).toEqual({ hinzugekommen: 2, weggefallen: 1, geaendert: 1 });
    expect(zaehlung(b, 'Y')).toEqual({ hinzugekommen: 0, weggefallen: 0, geaendert: 0 });
  });

  it('zählt bei hinzugekommenem alle als hinzugekommen, bei weggefallenem alle als weggefallen', () => {
    const b1 = sichtUnterschied([stand([]), stand([zu('Z', [['a', '1'], ['b', '1']])])]);
    expect(zaehlung(b1, 'Z')).toEqual({ hinzugekommen: 2, weggefallen: 0, geaendert: 0 });
    const b2 = sichtUnterschied([stand([zu('Z', [['a', '1'], ['b', '1']])]), stand([])]);
    expect(zaehlung(b2, 'Z')).toEqual({ hinzugekommen: 0, weggefallen: 2, geaendert: 0 });
  });

  it('zählt ein Element, das unter ein anderes zusammengeklapptes wechselt, beim ersten weggefallen und beim zweiten hinzugekommen', () => {
    const b = sichtUnterschied([stand([zu('Z1', [['a', '1']]), zu('Z2', [])]), stand([zu('Z1', []), zu('Z2', [['a', '1']])])]);
    expect(zaehlung(b, 'Z1')).toEqual({ hinzugekommen: 0, weggefallen: 1, geaendert: 0 });
    expect(zaehlung(b, 'Z2')).toEqual({ hinzugekommen: 1, weggefallen: 0, geaendert: 0 });
  });

  it('zählt ein Element, das im zweiten Stand selbst geliefert wird, dort als weggefallen', () => {
    const b = sichtUnterschied([stand([zu('Z', [['a', '1']])]), stand([zu('Z', []), el('a', { inhalt: '1' })])]);
    expect(zaehlung(b, 'Z')).toEqual({ hinzugekommen: 0, weggefallen: 1, geaendert: 0 });
  });

  it('zählt andere Kanten unter dem Element nicht', () => {
    const alt = stand([zu('Z', [['a', '1'], ['b', '1']])], [ka('Z', 'Z')]);
    const neu = stand([zu('Z', [['a', '1'], ['b', '1']])], [ka('Z', 'Z', 'io', ['anders'])]);
    expect(zaehlung(sichtUnterschied([alt, neu]), 'Z')).toEqual({ hinzugekommen: 0, weggefallen: 0, geaendert: 0 });
  });

  it('zählt bei einem nur im zweiten zusammengeklappten Element alle als hinzugekommen, bei einem nur im ersten ohne Zählung', () => {
    const b1 = sichtUnterschied([stand([el('Z')]), stand([zu('Z', [['a', '1'], ['b', '1']])])]);
    expect(zaehlung(b1, 'Z')).toEqual({ hinzugekommen: 2, weggefallen: 0, geaendert: 0 });
    const b2 = sichtUnterschied([stand([zu('Z', [['a', '1']])]), stand([el('Z')])]);
    expect(zaehlung(b2, 'Z')).toBeUndefined();
  });

  it('setzt an einem nicht zusammengeklappten Element keine Zählung', () => {
    expect(zaehlung(sichtUnterschied([stand([el('Z')]), stand([el('Z')])]), 'Z')).toBeUndefined();
  });
});
