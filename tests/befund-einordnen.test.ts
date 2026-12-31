/**
 * CR-GC-1231 — eine Einordnung je Befund (vorher `zaehlt`, `abgenommenIn`, `blockingOf`, `stufenRang`).
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { STAGE_SETS, type OntologyGraph } from '@sigloch/contracts/se';
import { befundEinordnen, BefundEinordnungSchema } from '../src/kernel/measure/focus-set.js';

const og = {
  elements: [
    { id: 'SYS-s', type: 'SYS', name: 'S', attributes: { acceptedFindings: [{ ruleId: 'AF-05', reason: 'lean' }] } },
    { id: 'REQ-r', type: 'REQ', name: 'R', attributes: { acceptedFindings: [{ ruleId: 'FM-03', reason: 'x' }, { ruleId: 'R-02', reason: 'x' }] } },
  ],
  traces: [],
} as unknown as OntologyGraph;
const ordne = (rule_id: string, element_id: string, severity: 'error' | 'warning' | 'info' = 'error') => {
  const antwort = befundEinordnen({ og, violations: [{ rule_id, element_id, severity }] });
  expect(BefundEinordnungSchema.parse(antwort)).toEqual(antwort);
  return antwort[0]!;
};

describe('CR-GC-1231: befundEinordnen', () => {
  it('zaehlt: Gate-Regeln und ND, nicht die Textregeln der Anforderungsqualitaet', () => {
    expect([ordne('R-01', 'REQ-r').zaehlt, ordne('ND-01', 'REQ-r').zaehlt, ordne('BQ-02', 'REQ-r').zaehlt]).toEqual([true, true, false]);
  });

  it('abgenommen: nur eine abnehmbare Regel, die ihr Traeger fuehrt; ohne Traeger gilt das System', () => {
    expect(ordne('FM-03', 'REQ-r').abgenommen).toBe(true);
    expect(ordne('R-02', 'REQ-r').abgenommen).toBe(false); // Architekturregel: nicht abnehmbar
    expect(ordne('FM-03', 'SYS-s').abgenommen).toBe(false);
    expect(ordne('AF-05', 'gibt-es-nicht').abgenommen).toBe(true);
  });

  it('blockiert: ein Fehler ohne Abnahme — keine Warnung, kein abgenommener Fehler', () => {
    expect([ordne('R-01', 'REQ-r').blockiert, ordne('R-01', 'REQ-r', 'warning').blockiert, ordne('FM-03', 'REQ-r').blockiert]).toEqual([true, false, false]);
  });

  it('rang: immer vor Stufe 1, dann die Stufe, eine unbekannte Regel hinten', () => {
    expect(ordne('R-18', 'REQ-r').rang).toBe(0);
    expect(ordne('R-33', 'SYS-s').rang).toBe(1);
    expect(ordne('XX-99', 'REQ-r').rang).toBe(STAGE_SETS.length + 1);
  });

  it('antwortet je Befund in der Reihenfolge der Anfrage', () => {
    const antwort = befundEinordnen({ og, violations: [{ rule_id: 'BQ-02', element_id: 'REQ-r', severity: 'error' }, { rule_id: 'R-01', element_id: 'REQ-r', severity: 'error' }] });
    expect(antwort.map((e) => e.zaehlt)).toEqual([false, true]);
  });
});
