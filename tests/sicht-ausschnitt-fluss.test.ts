/**
 * TEST-sicht-ausschnitt-fluss (CR-GC-1209, CR-GC-1227) — Fluss wird Kante.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core: ein Kernfall auf einem festen Graphen und zwei Fälle am
 * eingefrorenen echten Modell (Snapshot 2026-12-23): ein Fluss mit mehreren Verbrauchern (45 solche Flüsse im Modell)
 * ergibt je Verbraucher eine Kante der Art io mit der Kennung des Flusses und nie eine Kante mit der Kennung seiner io-Kanten.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { COMPOSE, knoten, kante, kanten, modell, rechne } from './helpers/sicht-modell.js';

describe('Ausschnittsrechnung: Fluss wird Kante', () => {
  it('macht einen nicht freigegebenen Fluss zwischen zwei gelieferten Elementen zu einer io-Kante mit seiner Kennung', () => {
    const g = { nodes: [knoten('p'), knoten('c'), knoten('f', 'FLOW')], edges: [kante('p', 'f', 'io'), kante('f', 'c', 'io')] };
    expect(kanten(rechne(g, { elemente: ['p', 'c'] }))).toEqual(['p -io-> c = f']);
  });

  it('am echten Modell: FLOW-audit-record mit zwei Verbrauchern ergibt zwei Kanten vom Erzeuger, beide mit der Kennung des Flusses', () => {
    const a = rechne(modell(), { elemente: ['FUNC-tool-context', 'FUNC-audit-stats', 'FUNC-audit-trail'] });
    expect(kanten(a)).toEqual([
      'FUNC-tool-context -io-> FUNC-audit-stats = FLOW-audit-record',
      'FUNC-tool-context -io-> FUNC-audit-trail = FLOW-audit-record',
    ]);
    expect(a.kanten.flatMap((k) => k.kennungen).some((id) => id.includes('-io->'))).toBe(false);
  });

  it('am echten Modell: ein freigegebener Fluss ist ein Element mit seinen io-Kanten und erzeugt keine Flusskante daneben', () => {
    const a = rechne(modell(), { elemente: ['FUNC-tool-context', 'FLOW-audit-record', 'FUNC-audit-stats', 'FUNC-audit-trail'] });
    expect(kanten(a)).toEqual([
      'FLOW-audit-record -io-> FUNC-audit-stats = FLOW-audit-record -io-> FUNC-audit-stats',
      'FLOW-audit-record -io-> FUNC-audit-trail = FLOW-audit-record -io-> FUNC-audit-trail',
      'FUNC-tool-context -io-> FLOW-audit-record = FUNC-tool-context -io-> FLOW-audit-record',
    ]);
  });

  it('ergibt bei Erzeuger unter A und B und Verbraucher unter B und C genau eine Kante A nach C mit der Kennung des Flusses', () => {
    const g = {
      nodes: [...['z1', 'z2', 'z3', 'x', 'y', 'w'].map((u) => knoten(u)), knoten('f', 'FLOW')],
      edges: [...['z1>x', 'z2>x', 'z2>y', 'z3>y'].map((s) => kante(s.split('>')[0]!, s.split('>')[1]!, 'compose')), kante('x', 'f', 'io'), kante('f', 'y', 'io')],
    };
    expect(kanten(rechne(g, { elemente: ['w'], zusammengeklappt: ['z1', 'z2', 'z3'], verschachtelung: [COMPOSE] }))).toEqual(['z1 -io-> z3 = f']);
  });

  it('ergibt bei Erzeuger unter A und B und Verbraucher nur unter B keine Kante', () => {
    const g = {
      nodes: [...['z1', 'z2', 'x', 'y', 'w'].map((u) => knoten(u)), knoten('f', 'FLOW')],
      edges: [kante('z1', 'x', 'compose'), kante('z2', 'x', 'compose'), kante('z2', 'y', 'compose'), kante('x', 'f', 'io'), kante('f', 'y', 'io')],
    };
    expect(kanten(rechne(g, { elemente: ['w'], zusammengeklappt: ['z1', 'z2'], verschachtelung: [COMPOSE] }))).toEqual([]);
  });
});
