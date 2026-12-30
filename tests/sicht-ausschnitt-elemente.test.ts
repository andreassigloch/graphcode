/**
 * TEST-sicht-ausschnitt-elemente (CR-GC-1209) — Elemente und umgebendes Element: welche Elemente die Ausschnittsrechnung liefert.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core (keine Kopie der Rechnung): ein Kernfall auf einem festen
 * Graphen und der Fall am eingefrorenen echten Modell (Snapshot 2026-12-23): ein zusammengeklapptes Element, ein
 * Element mit zwei zusammengeklappten Eltern wird verdeckt, ein Element mit offenem Elternteil bleibt sichtbar.
 * Die Randfälle auf festen Graphen (Kreise, doppelte Paare, Eltern am Ziel) laufen im Paket (CR-SM-540).
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { COMPOSE, element, knoten, kante, modell, rechne, uids } from './helpers/sicht-modell.js';

describe('Ausschnittsrechnung: Elemente', () => {
  it('liefert auf einem festen Graphen die freigegebenen und zusammengeklappten Elemente und lässt das verdeckte weg', () => {
    const g = { nodes: ['z', 'a', 'b', 'f'].map((u) => knoten(u)), edges: [kante('z', 'a', 'compose'), kante('a', 'b', 'compose')] };
    // a und b liegen unter dem zusammengeklappten z (b über die nicht freigegebene Stufe a hinweg); f ist ohne Elternteil.
    const a = rechne(g, { elemente: ['b', 'f'], zusammengeklappt: ['z'], verschachtelung: [COMPOSE] });
    expect(uids(a)).toEqual(['f', 'z']);
    expect(element(a, 'z')?.zusammengeklappt).toBe(true);
    expect(element(a, 'z')?.darunter.map((d) => d.uid)).toEqual(['a', 'b']);
  });

  it('am echten Modell: Element mit offenem Elternteil bleibt sichtbar, Element mit lauter zusammengeklappten Eltern wird verdeckt', () => {
    // FUNC-evaluate-all liegt unter FCHAIN-skill-report und FUNC-block-gate, FUNC-mode-machine-of unter FCHAIN-agent-query und FUNC-block-gate.
    const a = rechne(modell(), {
      elemente: ['FUNC-evaluate-all', 'FUNC-mode-machine-of', 'FCHAIN-agent-query'],
      zusammengeklappt: ['FUNC-block-gate', 'FCHAIN-skill-report'],
      verschachtelung: [COMPOSE],
    });
    expect(uids(a)).toEqual(['FCHAIN-agent-query', 'FCHAIN-skill-report', 'FUNC-block-gate', 'FUNC-mode-machine-of']);
    expect(uids(a)).not.toContain('FUNC-evaluate-all');
    const gate = element(a, 'FUNC-block-gate');
    expect(gate?.zusammengeklappt).toBe(true);
    // Die zehn Elemente unter dem Block, ohne das gelieferte FUNC-mode-machine-of, nach Kennung, je mit Prüfwert.
    expect(gate?.darunter.map((d) => d.uid)).toEqual([
      'FUNC-check-code-conformance', 'FUNC-evaluate-all', 'FUNC-evaluate-rules', 'FUNC-extract-mode-machines', 'FUNC-group-violations',
      'FUNC-hook-system', 'FUNC-mutate', 'FUNC-to-ontology-graph', 'FUNC-zug-bericht',
    ]);
    expect(gate?.darunter.every((d) => d.inhalt.length > 2)).toBe(true);
  });
});
