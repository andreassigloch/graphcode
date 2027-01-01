/** CR-GC-1259 — die abnehmbaren Regeln aus einer Auskunft, gegen den Regelkatalog geprueft. */
import { describe, it, expect } from 'vitest';
import { ALL_RULE_DEFS } from '@sigloch/contracts/se';
import { abnehmbareRegeln } from '../src/kernel/measure/focus-set.js';

describe('TEST-abnehmbare-regeln: abnehmbareRegeln (CR-GC-1259)', () => {
  it('enthaelt jede Analyse-Regel und die begruendeten Ausnahmen, keine Architekturregel', () => {
    const { regeln, begruendet } = abnehmbareRegeln();
    for (const r of ALL_RULE_DEFS.filter((d) => d.role === 'analysis')) expect(regeln).toContain(r.id);
    expect(begruendet).toEqual(['FM-03']);
    expect(regeln).toContain('FM-03');
    expect(regeln).not.toContain('R-02');
  });
});
