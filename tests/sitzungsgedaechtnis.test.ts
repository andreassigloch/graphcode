/**
 * CR-GC-1233: Das Sitzungsgedaechtnis ist EIN Stand je Harness: zwei Werkzeuge derselben Sitzung sehen denselben,
 * eine andere Sitzung sieht ihn nicht.
 */
import { describe, expect, it } from 'vitest';
import { SitzungsgedaechtnisSchema, sitzungsgedaechtnis } from '../src/loop/sitzungsgedaechtnis.js';

describe('CR-GC-1233: sitzungsgedaechtnis', () => {
  it('beginnt leer und haelt den Vertrag', () => {
    const g = sitzungsgedaechtnis({});
    expect(SitzungsgedaechtnisSchema.parse(g)).toEqual({
      task: 'kern', last: null, deferred: [], steerVerlauf: [], steerOptimum: null, genannt: {}, suggestAufruf: null,
    });
  });

  it('was ein Werkzeug merkt, liest das naechste derselben Sitzung', () => {
    const harness = {};
    sitzungsgedaechtnis(harness).genannt['R-01'] = 2;
    sitzungsgedaechtnis(harness).suggestAufruf = { graphVersion: 7, befunde: [{ ruleId: 'RD-04', elementId: 'FUNC-x' }] };
    expect(sitzungsgedaechtnis(harness).genannt).toEqual({ 'R-01': 2 });
    expect(sitzungsgedaechtnis(harness).suggestAufruf?.graphVersion).toBe(7);
  });

  it('eine andere Sitzung beginnt mit eigenem Stand', () => {
    const erste = sitzungsgedaechtnis({});
    erste.deferred.push('a');
    erste.genannt['R-01'] = 1;
    const zweite = sitzungsgedaechtnis({});
    expect(zweite.deferred).toEqual([]);
    expect(zweite.genannt).toEqual({});
  });
});
