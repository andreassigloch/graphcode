/**
 * TEST-sicht-ausschnitt-umgebung (CR-GC-1209, CR-GC-1227) — Umgebendes Element und Gelenk.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core: ein Kernfall auf einem festen Graphen und drei Fälle am
 * eingefrorenen echten Modell (Snapshot 2026-12-23): ein Element mit zwei Eltern ist Gelenk, mit gemeinsamem
 * umgebendem Element und ohne; die Zuordnung zeigt vom Kind zum Elternteil (Elternteil am Ziel der Kante).
 * CR-GC-1227: ein Gelenk mit Kindern steht im nicht zusammengeklappten nächsten Element mit der kleinsten Kennung, die Eltern bleiben voll.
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

describe('Ausschnittsrechnung: Gelenk mit Kindern (CR-GC-1227)', () => {
  const kind = kante('x', 'kind', 'compose');
  const lage = (a: ReturnType<typeof rechne>, uid: string) => ({ in: element(a, uid)?.in, eltern: element(a, uid)?.eltern });
  const eltern = (...paare: string[]) => paare.map((s) => kante(s.split('>')[0]!, s.split('>')[1]!, 'compose'));

  it('nennt unter zwei offenen Elternteilen ohne gemeinsames Element das mit der kleinsten Kennung als umgebendes Element, die Eltern voll', () => {
    const g = { nodes: ['o2', 'o1', 'x', 'kind'].map((u) => knoten(u)), edges: [...eltern('o2>x', 'o1>x'), kind] };
    expect(lage(rechne(g, { elemente: ['o1', 'o2', 'x'], verschachtelung: [COMPOSE] }), 'x')).toEqual({ in: 'o1', eltern: ['o1', 'o2'] });
  });

  it('nennt unter einem zusammengeklappten und einem offenen Elternteil das offene als umgebendes Element und beide als Eltern', () => {
    const g = { nodes: ['c', 'o', 'x', 'kind'].map((u) => knoten(u)), edges: [...eltern('c>x', 'o>x'), kind] };
    expect(lage(rechne(g, { elemente: ['o', 'x'], zusammengeklappt: ['c'], verschachtelung: [COMPOSE] }), 'x')).toEqual({ in: 'o', eltern: ['c', 'o'] });
  });

  it('nennt kein umgebendes Element, wenn kein nächstes Elternteil offen ist', () => {
    const g = { nodes: ['c', 'u', 'x', 'kind'].map((u) => knoten(u)), edges: [...eltern('c>x', 'u>x'), kind] };
    expect(lage(rechne(g, { elemente: ['x'], zusammengeklappt: ['c'], verschachtelung: [COMPOSE] }), 'x')).toEqual({ in: undefined, eltern: ['c'] });
  });

  it('nennt ohne Kinder unter zwei offenen Elternteilen ohne gemeinsames Element wie bisher kein umgebendes Element', () => {
    const g = { nodes: ['o2', 'o1', 'x'].map((u) => knoten(u)), edges: eltern('o2>x', 'o1>x') };
    expect(lage(rechne(g, { elemente: ['o1', 'o2', 'x'], verschachtelung: [COMPOSE] }), 'x')).toEqual({ in: undefined, eltern: ['o1', 'o2'] });
  });

  it('am echten Modell: eine Wirkkette mit Kindern in mehreren UC steht im offenen UC mit der kleinsten Kennung, alle UC bleiben Eltern', () => {
    const g = modell();
    const ucVon = (f: string) => g.edges.filter((k) => k.edgeType === 'compose' && k.targetId === f && k.sourceId.startsWith('UC-')).map((k) => k.sourceId).sort();
    const kette = g.nodes.find((n) => n.type === 'FCHAIN' && ucVon(n.uid).length > 1 && g.edges.some((k) => k.edgeType === 'compose' && k.sourceId === n.uid));
    expect(kette, 'FCHAIN mit Kindern in mehreren UC im Modell').toBeDefined();
    const ucs = ucVon(kette!.uid);
    const kindUid = g.edges.find((k) => k.edgeType === 'compose' && k.sourceId === kette!.uid)!.targetId;
    const a = rechne(g, { elemente: [...ucs, kette!.uid, kindUid], verschachtelung: [COMPOSE] });
    expect(element(a, kette!.uid)).toMatchObject({ in: ucs[0], eltern: ucs });
  });
});
