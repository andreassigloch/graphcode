/**
 * TEST-sicht-ausschnitt-aus-definition (CR-GC-1209) — Ausschnitt folgt der Definition: Stände, Kanten und ihre Kennungen.
 *
 * Läuft gegen das gebaute Paket @sigloch/graph-api-core: Kernfälle auf einem festen Graphen und ein Fall am
 * eingefrorenen echten Modell (Snapshot 2026-12-23): die Kanten unter einem zusammengeklappten Element werden zu
 * einer Kante je Paar mit der Kennung der Modellkante (Quelle, Art, Ziel). Die weiteren Randfälle laufen im Paket (CR-SM-540).
 *
 * @author andreas@siglochconsulting
 */
import { describe, expect, it } from 'vitest';
import { sichtAusschnitt } from '@sigloch/graph-api-core';
import { COMPOSE, aufgeloest, knoten, kante, kanten, modell, rechne } from './helpers/sicht-modell.js';

describe('Ausschnittsrechnung: folgt der Definition', () => {
  it('trägt Name und Art der Stände in deren Reihenfolge und ordnet Modellkanten unter zusammengeklappten Elementen je Paar einer Kante mit Kennungen zu', () => {
    const g = { nodes: ['p', 'c1', 'c2', 'z1', 'z2'].map((u) => knoten(u)), edges: [kante('z1', 'c1', 'compose'), kante('z2', 'c2', 'compose'), kante('p', 'c1', 'uses'), kante('p', 'c2', 'uses')] };
    const sicht = aufgeloest(g, { elemente: ['p'], zusammengeklappt: ['z1', 'z2'], verschachtelung: [COMPOSE] });
    const zwei = sichtAusschnitt({ ...sicht, staende: [sicht.staende[0]!, { ...sicht.staende[0]!, name: 'Vergleich', art: 'gespeichert' }] });
    expect(zwei.map((a) => a.stand)).toEqual([{ art: 'heute', name: 'Heute' }, { art: 'gespeichert', name: 'Vergleich' }]);
    expect(kanten(zwei[0]!)).toEqual(['p -uses-> z1 = p -uses-> c1', 'p -uses-> z2 = p -uses-> c2']);
    // Eine Kante der Verschachtelung ist nie eine Kante des Ausschnitts.
    expect(zwei[0]!.kanten.some((k) => k.art === 'compose')).toBe(false);
  });

  it('am echten Modell: Erfüllungen unter dem zusammengeklappten Block werden eine Kante je Anforderung mit der Kennung der Modellkante', () => {
    const a = rechne(modell(), {
      elemente: ['REQ-aufrufkanten-liefern', 'REQ-graph-code-conformance', 'REQ-testdateien-liefern'],
      zusammengeklappt: ['FUNC-block-gate'],
      verschachtelung: [COMPOSE],
      kantenarten: ['satisfy'],
    });
    expect(kanten(a)).toEqual([
      'FUNC-block-gate -satisfy-> REQ-aufrufkanten-liefern = FUNC-check-code-conformance -satisfy-> REQ-aufrufkanten-liefern',
      'FUNC-block-gate -satisfy-> REQ-graph-code-conformance = FUNC-check-code-conformance -satisfy-> REQ-graph-code-conformance',
      'FUNC-block-gate -satisfy-> REQ-testdateien-liefern = FUNC-check-code-conformance -satisfy-> REQ-testdateien-liefern',
    ]);
  });
});
