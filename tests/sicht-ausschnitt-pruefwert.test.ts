/**
 * TEST-sicht-ausschnitt-pruefwert (CR-GC-1209) — Prüfwert folgt dem Inhalt.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core: ein Kernfall auf einem festen Graphen und zwei Fälle am
 * eingefrorenen echten Modell (Snapshot 2026-12-23): Schlüsselfolge und Textform eines echten Knotens mit
 * Attributen und verschachteltem realRef, und: der Prüfwert hängt allein vom Knoten ab, auch unter einem zusammengeklappten Element.
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { COMPOSE, element, knoten, modell, rechne } from './helpers/sicht-modell.js';

describe('Ausschnittsrechnung: Prüfwert', () => {
  it('bildet auf einem festen Graphen den Text mit sortierten Schlüsseln und streicht leere Werte und createdAt', () => {
    const k = { ...knoten('a', 'FUNC'), description: '', attributes: { zeta: 1, alpha: null, beta: [], createdAt: 'x', __intern: 'y', bool: true } };
    const a = rechne({ nodes: [k], edges: [] }, { elemente: ['a'] });
    expect(element(a, 'a')?.inhalt).toBe('{"attributes":{"bool":"true","zeta":"1"},"name":"N a","type":"FUNC"}');
  });

  it('am echten Modell: ein Knoten mit Attributen und verschachteltem realRef hat die Schlüsselfolge attributes, description, name, type und Text statt Wahrheitswert', () => {
    const inhalt = element(rechne(modell(), { elemente: ['FUNC-chain-metrics'] }), 'FUNC-chain-metrics')!.inhalt;
    expect(inhalt.startsWith('{"attributes":{"external":"true","realRef":{"file":"packages/contracts/src/se/chain-metrics.ts","lang":"ts","symbol":"chainMetrics"},"status":"done"},"description":"Projiziert')).toBe(true);
    expect(inhalt.endsWith('"name":"chainMetrics(graph)","type":"FUNC"}')).toBe(true);
  });

  it('am echten Modell: der Prüfwert eines Knotens ist derselbe frei und unter einem zusammengeklappten Element', () => {
    const frei = rechne(modell(), { elemente: ['FUNC-hook-system'] });
    const darunter = rechne(modell(), { elemente: ['FUNC-block-gate'], zusammengeklappt: ['FUNC-block-gate'], verschachtelung: [COMPOSE] });
    const unter = element(darunter, 'FUNC-block-gate')!.darunter.find((d) => d.uid === 'FUNC-hook-system');
    expect(unter?.inhalt).toBe(element(frei, 'FUNC-hook-system')?.inhalt);
  });
});
