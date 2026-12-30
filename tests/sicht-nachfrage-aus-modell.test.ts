/**
 * TEST-nachfrage-aus-modell — die Kennung im Bild führt zum Element oder zur Kante des Modells (CR-GC-1216).
 *
 * Für die drei Bilder, die den Stand heute zeigen (allein, als Vergleich, als Basis eines Vorschlags): jede Kennung,
 * die der Stand heute hat, ergibt genau einen Treffer; jede, die er nicht hat, weist das Bild als weggefallen, als
 * Vorschlag oder als fehlend aus. Was heute da ist, liest der Test aus den Listen des Hosts, nicht aus der Nachfrage.
 * Das Modell ist erfunden (keine Kundendaten). Braucht einen Build.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SichtBildSchema } from '@sigloch/graph-api-core';
import { elementeImBild, kantenImBild, lies, markenImBild } from './helpers/sicht-befund.js';
import { starteSichtHost, type SichtHost } from './helpers/sicht-host.js';
import { frageNach, ladenMitModul, zug } from './helpers/sicht-nachfrage.js';

const heute = { art: 'heute', name: 'Heute' };
const FREIGABE = { elemente: ['FUNC-kasse', 'FUNC-lager', 'FUNC-versand', 'REQ-bestand', 'REQ-porto', 'FUNC-fehlt', 'FUNC-neu'] };
const VORSCHLAG =
  '## Nodes\n### FUNC\n+ FUNC-neu|Zählt nach. [__name:Inventur]\n- FUNC-lager\n\n## Edges\n+ FUNC-neu -satisfy-> REQ-porto\n' +
  '- FUNC-lager -satisfy-> REQ-bestand\n';

describe('TEST-nachfrage-aus-modell', () => {
  let host: SichtHost;

  beforeAll(async () => {
    host = await starteSichtHost(ladenMitModul());
    await zug(host, '## Nodes\n### FUNC\n- FUNC-versand\n');
  }, 60_000);

  afterAll(async () => {
    await host?.schliessen();
  });

  /** Alle Kennungen, die das Modell heute führt: Elemente und Kanten `A -art-> B`. */
  const imModell = async (): Promise<Set<string>> => {
    const { nodes } = await host.ruf<{ nodes: { uid: string }[] }>('graph_elements', { format: 'json' });
    const { edges } = await host.ruf<{ edges: { sourceId: string; edgeType: string; targetId: string }[] }>('graph_get_edges', {});
    return new Set([...nodes.map((n) => n.uid), ...edges.map((e) => `${e.sourceId} -${e.edgeType}-> ${e.targetId}`)]);
  };

  /** Ein Bild holen und jede seiner Kennungen nachfragen; `nichtHeute` sind die, die das Modell nicht führt. */
  const prüfe = async (staende: Record<string, unknown>, nichtHeute: string[]): Promise<void> => {
    const bild = SichtBildSchema.parse(
      await host.ruf('graph_sicht', { anfrage: { art: 'zeigen', definition: { freigabe: FREIGABE, ...staende } } }),
    );
    const baum = lies(bild.svg);
    const marken = markenImBild(baum);
    const modell = await imModell();
    const kennungen = [...new Set([...elementeImBild(baum), ...kantenImBild(baum), ...bild.fehlend])];
    expect(kennungen, 'jedes freigegebene Element steht im Bild oder unter fehlend').toEqual(expect.arrayContaining(FREIGABE.elemente));

    const fehlen: string[] = [];
    for (const kennung of kennungen) {
      // Ein Fluss steht mit seiner Kennung am Pfeil; er ist ein Element des Modells.
      const da = modell.has(kennung);
      expect(await frageNach(host, kennung), kennung).toHaveLength(da ? 1 : 0);
      if (da) continue;
      fehlen.push(kennung);
      const marke = marken.elemente[kennung] ?? marken.kanten[kennung];
      expect(bild.fehlend.includes(kennung) || marke === 'weggefallen' || marke === 'vorschlag', `${kennung} ausgewiesen (${marke})`).toBe(true);
    }
    expect(fehlen.sort()).toEqual(nichtHeute);
  };

  it('allein der Stand heute: jede Kennung trifft genau einmal oder ist als fehlend ausgewiesen', async () => {
    await prüfe({ basis: heute }, ['FUNC-fehlt', 'FUNC-neu', 'FUNC-versand']);
  }, 60_000);

  it('heute als Vergleich: jede Kennung trifft genau einmal oder ist als weggefallen oder fehlend ausgewiesen', async () => {
    await prüfe({ basis: { art: 'commit', name: 'Vorher', ref: host.commit }, vergleich: heute }, [
      'FUNC-fehlt',
      'FUNC-neu',
      'FUNC-versand',
      'FUNC-versand -satisfy-> REQ-porto',
    ]);
  }, 60_000);

  it('Vorschlag auf heute: jede Kennung trifft genau einmal oder ist als Vorschlag oder fehlend ausgewiesen', async () => {
    await prüfe({ basis: heute, vergleich: { art: 'vorschlag', name: 'Umbau', aenderungssatz: VORSCHLAG } }, [
      'FUNC-fehlt',
      'FUNC-neu',
      'FUNC-neu -satisfy-> REQ-porto',
      'FUNC-versand',
    ]);
  }, 60_000);
});
