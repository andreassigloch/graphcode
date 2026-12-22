/**
 * TEST-messung-folgt-loeschung — verifies REQ-messung-folgt-loeschung (CR-GC-1171).
 * Eine Messung mit gleichem Fingerabdruck wird neu gemessen, sobald ein Pfad in `laedt` nicht mehr existiert.
 */
import { describe, it, expect } from 'vitest';
// @ts-expect-error — .mjs-Skript ohne Typen
import { waehleZuMessen } from '../scripts/model-test-set.mjs';

describe('TEST-messung-folgt-loeschung: Messung folgt Loeschung, Auswahl', () => {
  it('waehlt eine Testdatei mit verschwundenem laedt-Pfad, nicht eine ohne', () => {
    const files = ['tests/a.test.ts', 'tests/b.test.ts'];
    const hashes = { 'tests/a.test.ts': 'h1', 'tests/b.test.ts': 'h2' };
    const old = {
      'tests/a.test.ts': { hash: 'h1', liest: [], laedt: ['tests/weg.test.ts', 'src/da.ts'] },
      'tests/b.test.ts': { hash: 'h2', liest: [], laedt: ['src/da.ts', 'tests/'] },
    };
    const existiert = (p: string) => p !== 'tests/weg.test.ts';
    expect(waehleZuMessen({ files, old, hashes, alle: false, existiert })).toEqual(['tests/a.test.ts']);
  });
});
