/**
 * TEST-test-ergebnis (CR-GC-1239) — `resultOf`: das Ergebnis einer Abnahme über alle ihre `testRefs`.
 *
 * Bestanden heißt: jeder Eintrag ist gelaufen und grün. Sonst gilt das schlechteste Ergebnis; ein Eintrag ohne Lauf
 * macht die ganze Abnahme `not-run`, auch neben einem roten.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { resultOf } from '../src/projections/verification-report.js';

const refs = (...ergebnisse: Array<string | undefined>) => ({
  testRefs: ergebnisse.map((result, i) => ({ file: `tests/t${i}.test.ts`, tool: 'vitest', level: 'unit', ...(result ? { result } : {}) })),
});

describe('TEST-test-ergebnis: das schlechteste Ergebnis gilt', () => {
  it.each([
    [['passed', 'passed'], 'passed'],
    [['passed', 'pending'], 'pending'],
    [['pending', 'skipped', 'passed'], 'skipped'],
    [['skipped', 'failed', 'passed'], 'failed'],
    [['passed', undefined], 'not-run'],
    [['failed', undefined], 'not-run'],
  ])('%j ergibt %s', (ergebnisse, erwartet) => {
    expect(resultOf(refs(...ergebnisse))).toBe(erwartet);
  });

  it('ohne Bindung zählt das Ergebnis am Knoten, sonst ist die Abnahme nicht gelaufen', () => {
    expect(resultOf({ testResult: 'failed' })).toBe('failed');
    expect(resultOf({ testResult: 'gruen' })).toBe('not-run');
    expect(resultOf({})).toBe('not-run');
  });
});
