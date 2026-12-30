/**
 * TEST-sicht-ausschnitt-umgebung (CR-GC-1209) — Umgebendes Element und Gelenk.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core: ein Kernfall auf einem festen Graphen und drei Fälle am
 * eingefrorenen echten Modell (Snapshot 2026-12-23): ein Element mit zwei Eltern ist Gelenk, mit gemeinsamem
 * umgebendem Element und ohne; die Zuordnung zeigt vom Kind zum Elternteil (Elternteil am Ziel der Kante).
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { ALLOCATE, COMPOSE, element, knoten, kante, modell, rechne } from './helpers/sicht-modell.js';

describe('Ausschnittsrechnung: umgebendes Element und Gelenk', () => {
  it('nennt auf einem festen Graphen das umgebende Element über eine nicht freigegebene Stufe und beim Gelenk beide Eltern', () => {
    const g = { nodes: ['top', 'mid', 'x', 'p1', 'p2', 'k'].map((u) => knoten(u)), edges: ['mid>x', 'top>mid', 'top>p1', 'top>p2', 'p1>k', 'p2>k'].map((s) => kante(s.split('>')[0]!, s.split('>')[1]!, 'compose')) };
    const a = rechne(g, { elemente: ['top', 'x', 'p1', 'p2', 'k'], verschachtelung: [COMPOSE] });
    expect(element(a, 'x')).toMatchObject({ in: 'top', eltern: [] });
    expect(element(a, 'k')).toMatchObject({ in: 'top', eltern: ['p1', 'p2'] });
    expect(element(a, 'top')?.in).toBeUndefined();
  });

  it('am echten Modell: ein Element in zwei Wirkketten ist Gelenk, die Rahmen-Wurzel ist sein umgebendes Element', () => {
    const a = rechne(modell(), { elemente: ['SYS-graphcode', 'FCHAIN-apply-gate', 'FCHAIN-steering-loop', 'FUNC-evaluate-rules'], verschachtelung: [COMPOSE] });
    expect(element(a, 'FUNC-evaluate-rules')).toMatchObject({ eltern: ['FCHAIN-apply-gate', 'FCHAIN-steering-loop'], in: 'SYS-graphcode' });
    expect(element(a, 'FCHAIN-apply-gate')).toMatchObject({ eltern: [], in: 'SYS-graphcode' });
  });

  it('am echten Modell: ohne gemeinsames umgebendes Element nennt das Gelenk die Eltern und kein umgebendes Element', () => {
    const a = rechne(modell(), { elemente: ['FCHAIN-apply-gate', 'FCHAIN-steering-loop', 'FUNC-evaluate-rules'], verschachtelung: [COMPOSE] });
    const e = element(a, 'FUNC-evaluate-rules');
    expect(e?.eltern).toEqual(['FCHAIN-apply-gate', 'FCHAIN-steering-loop']);
    expect(e?.in).toBeUndefined();
  });

  it('am echten Modell: das Elternteil am Ziel der Kante (allocate) wird zum umgebenden Element', () => {
    const a = rechne(modell(), { elemente: ['FUNC-chain-metrics', 'MOD-projections'], verschachtelung: [ALLOCATE] });
    expect(element(a, 'FUNC-chain-metrics')).toMatchObject({ in: 'MOD-projections', eltern: [] });
    expect(element(a, 'MOD-projections')?.in).toBeUndefined();
  });
});
