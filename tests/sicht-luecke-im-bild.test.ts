/**
 * TEST-luecke-im-bild — ein Vorschlag steht getrennt im Bild, ändert den Store nicht, und angenommen steht genau
 * das Gezeigte darin (CR-GC-1215).
 *
 * Wegwerf-Store (Harness mit Kuzu) über einem Wegwerf-Repo; das Bild über `graph_sicht`, die Annahme über
 * `graph_mutate` desselben Registers. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SichtBildSchema } from '@sigloch/graph-api-core';
import { elementeImBild, kantenImBild, lies, markenImBild } from './helpers/sicht-befund.js';
import { aufraeumen } from './helpers/sicht-repo.js';
import { startHost, type WerkzeugHost } from './helpers/sicht-werkzeug.js';

let host: WerkzeugHost;
beforeAll(async () => {
  host = await startHost();
});
afterAll(async () => {
  await host?.schliessen();
  aufraeumen();
});

/** Zum Grundmodell (REQ-a, TEST-a, FUNC-a) fehlt eine zweite Anforderung samt Test und Funktion. */
const VORSCHLAG = [
  '## Nodes',
  '### REQ',
  '+ REQ-neu|Eine zweite Anforderung. [__name:Anforderung B]',
  '@kinds ["functional"]',
  '### TEST',
  '+ TEST-neu|Prueft die zweite Anforderung. [__name:Test B]',
  '### FUNC',
  '+ FUNC-neu|Erfuellt die zweite Anforderung. [__name:Funktion B]',
  '',
  '## Edges',
  '+ TEST-neu -verify-> REQ-neu',
  '+ FUNC-neu -satisfy-> REQ-neu',
  '',
].join('\n');

const FREIGABE = ['FUNC-a', 'FUNC-neu', 'REQ-a', 'REQ-neu', 'TEST-a', 'TEST-neu'];

const zeige = async () => {
  const antwort = await host.registry['graph_sicht'].handler({
    anfrage: {
      art: 'zeigen',
      definition: {
        freigabe: { elemente: FREIGABE },
        basis: { art: 'heute', name: 'Heute' },
        vergleich: { art: 'vorschlag', name: 'Ergaenzung', aenderungssatz: VORSCHLAG },
      },
    },
  });
  const bild = SichtBildSchema.parse(antwort);
  return { bild, baum: lies(bild.svg) };
};

/** Der Inhalt des Stores: Kennungen der Elemente und Kanten, dazu der ganze Graph als Text. */
const store = () => {
  const graph = host.harness.getGraph();
  return {
    elemente: graph.nodes.map((n) => n.uid).sort(),
    kanten: graph.edges.map((e) => `${e.sourceId} -${e.edgeType}-> ${e.targetId}`).sort(),
    ganz: JSON.stringify(graph),
  };
};

describe('TEST-luecke-im-bild', () => {
  it('der Vorschlag steht getrennt im Bild, der Store bleibt gleich; angenommen steht genau das Gezeigte darin', async () => {
    const vorher = store();

    const offen = await zeige();
    expect(offen.bild.staende[1]).toMatchObject({ art: 'vorschlag', vorschlag: 'offen' });
    expect(offen.bild.fehlend).toEqual([]);
    expect(markenImBild(offen.baum)).toEqual({
      elemente: { 'FUNC-neu': 'vorschlag', 'REQ-neu': 'vorschlag', 'TEST-neu': 'vorschlag' },
      kanten: { 'FUNC-neu -satisfy-> REQ-neu': 'vorschlag', 'TEST-neu -verify-> REQ-neu': 'vorschlag' },
    });
    expect(store(), 'das Ansehen ändert nichts').toEqual(vorher);

    const zug = await host.registry['graph_mutate'].handler({ formatE: VORSCHLAG, consumerId: 'abnahme-sicht' });
    expect(zug).toMatchObject({ success: true });

    const danach = await zeige();
    expect(danach.bild.staende[1]).toMatchObject({ vorschlag: 'uebernommen' });
    expect(markenImBild(danach.baum)).toEqual({ elemente: {}, kanten: {} });
    // genau das Gezeigte: alles Freigegebene steht im Store, dazugekommen ist, was ausgezeichnet war, und nichts anderes
    const nachher = store();
    expect(elementeImBild(offen.baum)).toEqual(FREIGABE);
    expect(nachher.elemente).toEqual([...vorher.elemente, ...Object.keys(markenImBild(offen.baum).elemente)].sort());
    expect(nachher.kanten).toEqual(kantenImBild(offen.baum));
  }, 60_000);
});
