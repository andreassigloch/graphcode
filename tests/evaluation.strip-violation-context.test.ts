/**
 * CR-GC-1179 — `stripViolationContext(violations)`: die Befunde ohne `context`, der Rest unverändert.
 *
 * `context` trägt die Fix-Automations-Daten (candidate_targets, existing_traces) und macht den
 * Löwenanteil der Antwortbytes aus. Geprüft wird an Befunden mit und ohne `context`, mit Feldern
 * über den Vertrag hinaus (die Auswertung hängt `source` an) und mit der Eingabe als Stellgröße:
 * die Eingabe bleibt, wie sie war.
 */
import { describe, it, expect } from 'vitest';
import type { RuleViolation } from '@sigloch/contracts/harness';
import { stripViolationContext, StripViolationContextAntwortSchema } from '../src/kernel/evaluation.js';

type Befund = RuleViolation & { source?: string };

const MIT_KONTEXT: Befund = {
  ruleId: 'R-01',
  severity: 'error',
  message: 'REQ ohne Test',
  elementId: 'REQ-a',
  fixHint: 'TEST anlegen',
  context: { candidate_targets: ['TEST-x'], existing_traces: [] },
};
const OHNE_KONTEXT: Befund = { ruleId: 'R-02', severity: 'warning', message: 'FUNC ohne REQ' };

describe('stripViolationContext', () => {
  it('entfernt context und lässt jedes andere Feld, auch unbekannte, in der Reihenfolge der Eingabe stehen', () => {
    const ein: Befund[] = [{ ...MIT_KONTEXT, source: 'rules' }, OHNE_KONTEXT, { ...MIT_KONTEXT, ruleId: 'R-03', source: 'conformance' }];
    const aus = stripViolationContext(ein);
    expect(aus).toEqual([
      { ruleId: 'R-01', severity: 'error', message: 'REQ ohne Test', elementId: 'REQ-a', fixHint: 'TEST anlegen', source: 'rules' },
      { ruleId: 'R-02', severity: 'warning', message: 'FUNC ohne REQ' },
      { ruleId: 'R-03', severity: 'error', message: 'REQ ohne Test', elementId: 'REQ-a', fixHint: 'TEST anlegen', source: 'conformance' },
    ]);
    for (const v of aus) expect('context' in v).toBe(false);
    expect(StripViolationContextAntwortSchema.safeParse(aus).success).toBe(true);
  });

  it('verändert die Eingabe nicht: der Befund dort trägt seinen context weiter', () => {
    const ein = [{ ...MIT_KONTEXT }];
    stripViolationContext(ein);
    expect(ein[0]!.context).toEqual({ candidate_targets: ['TEST-x'], existing_traces: [] });
  });

  it('gibt für keine Befunde keine zurück', () => {
    expect(stripViolationContext([])).toEqual([]);
  });
});
