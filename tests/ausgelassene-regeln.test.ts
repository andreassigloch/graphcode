/** CR-GC-1259 — ausgelassene Regeln als Ids. */
import { describe, it, expect } from 'vitest';
import { ausgelasseneRegeln } from '../src/kernel/evaluation.js';

describe('TEST-ausgelassene-regeln: ausgelasseneRegeln (CR-GC-1259)', () => {
  it('nimmt die als Regel markierten Eintraege und behaelt die Reihenfolge', () => {
    expect(ausgelasseneRegeln({ skipped: ['rule:R-10', 'conformance', 'rule:ND-01'] })).toEqual(['R-10', 'ND-01']);
  });
});
