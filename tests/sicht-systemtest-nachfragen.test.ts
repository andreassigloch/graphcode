/**
 * TEST-systemtest-bild-nachfragen — der Use Case Zum Bild nachfragen, Schritt für Schritt als Nutzer (CR-GC-1216).
 *
 * Der Auftraggeber bekommt ein Bild und fragt zu einem Element oder Pfeil nach; die Antwort kommt allein über die
 * Lesewerkzeuge eines laufenden Hosts auf einem Wegwerf-Repo, mit der Kennung aus dem Bild. Die Abfrage antwortet
 * für den Stand heute. Das Modell ist erfunden (keine Kundendaten). Braucht einen Build.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SichtBildSchema, type SichtBild } from '@sigloch/graph-api-core';
import { isAlive } from '../src/surface/gve-sessions.js';
import { elementeImBild, gruppe, kantenImBild, lies, markenImBild, mitKlasse, type Knoten as Bildknoten } from './helpers/sicht-befund.js';
import { starteSichtHost, type SichtHost } from './helpers/sicht-host.js';
import { IM_MODUL, frageNach, ladenMitModul, zug, type Knoten } from './helpers/sicht-nachfrage.js';

const FUNKTIONEN = ['FUNC-kasse', 'FUNC-lager', 'FUNC-versand'];
const ALLE = ['MOD-laden', ...FUNKTIONEN, 'REQ-bestand', 'REQ-porto', 'TEST-bestand'];

describe('TEST-systemtest-bild-nachfragen', () => {
  let host: SichtHost;

  beforeAll(async () => {
    host = await starteSichtHost(ladenMitModul());
  }, 60_000);

  afterAll(async () => {
    await host?.schliessen();
    if (host) expect(isAlive(host.pid), 'der Wegwerf-Host ist beendet').toBe(false);
  });

  const zeige = async (definition: Record<string, unknown>): Promise<{ bild: SichtBild; baum: Bildknoten; kennungen: string[] }> => {
    const bild = SichtBildSchema.parse(await host.ruf('graph_sicht', { anfrage: { art: 'zeigen', definition } }));
    const baum = lies(bild.svg);
    return { bild, baum, kennungen: [...new Set([...elementeImBild(baum), ...kantenImBild(baum)])] };
  };

  /** Zu jeder Kennung nachfragen; zurück kommen die ohne Treffer. Mehr als einen Treffer gibt es nie. */
  const ohneTreffer = async (kennungen: string[]): Promise<string[]> => {
    const leer: string[] = [];
    for (const kennung of kennungen) {
      const treffer = await frageNach(host, kennung);
      expect(treffer.length, kennung).toBeLessThanOrEqual(1);
      if (treffer.length === 0) leer.push(kennung);
    }
    return leer.sort();
  };

  const markeVon = (baum: Bildknoten, kennung: string): string | undefined => {
    const marken = markenImBild(baum);
    return marken.elemente[kennung] ?? marken.kanten[kennung];
  };

  it('Frage „Was ist das im Bild?": jede Kennung führt zum Modell, eine fehlende wird genannt, alte Stände beantwortet die Abfrage nicht', async () => {
    expect(existsSync(join(host.repo, '.graphcode', 'owner.lock')), 'der Host gehört dem Wegwerf-Repo').toBe(true);
    const heute = { art: 'heute', name: 'Heute' };

    // Schritt 1: ein Bild vom Stand heute — jede Kennung findet ihr Element oder ihre Kante, unter demselben Namen.
    const offen = await zeige({ freigabe: { elemente: [...ALLE, 'FUNC-fehlt'], verschachtelung: IM_MODUL }, basis: heute });
    expect(offen.kennungen).toEqual(expect.arrayContaining([...ALLE, 'FLOW-verkauf', 'FUNC-versand -satisfy-> REQ-porto']));
    expect(await ohneTreffer(offen.kennungen)).toEqual([]);
    for (const uid of ALLE) {
      const [treffer] = (await frageNach(host, uid)) as Knoten[];
      expect(treffer!.uid, uid).toBe(uid);
      expect(mitKlasse(gruppe(offen.baum, uid), 'sicht-name')[0]!.text, uid).toBe(treffer!.name);
    }
    // Was fehlt, sagt das Bild, und die Abfrage findet es nicht.
    expect(offen.bild.fehlend).toEqual(['FUNC-fehlt']);
    expect(await ohneTreffer(offen.bild.fehlend)).toEqual(['FUNC-fehlt']);

    // Schritt 2: das Modul zugeklappt — ein Pfeil bündelt mehrere Kanten, jede Kennung darunter wird gefunden.
    const zu = await zeige({
      freigabe: { elemente: ['MOD-laden', 'FUNC-versand', 'REQ-bestand'], zusammengeklappt: ['MOD-laden'], verschachtelung: IM_MODUL },
      basis: heute,
    });
    const buendel = mitKlasse(zu.baum, 'sicht-kante').map((k) => JSON.parse(k.attrs['data-kennungen']!) as string[]);
    expect(buendel.sort()).toEqual([
      ['FLOW-avis', 'FLOW-lieferung'],
      ['FUNC-kasse -satisfy-> REQ-bestand', 'FUNC-lager -satisfy-> REQ-bestand'],
    ]);
    expect(await ohneTreffer(zu.kennungen)).toEqual([]);

    // Schritt 3: das Modell ändert sich durch das Gate — entfernt, geändert, neu.
    await zug(host, '## Nodes\n### FUNC\n- FUNC-versand\n');
    await zug(
      host,
      '## Nodes\n### FUNC\n~ FUNC-lager|Führt den Bestand und bucht Rückläufer.\n+ FUNC-retoure|Nimmt Ware zurück. [__name:Retoure]\n' +
        '\n## Edges\n+ FUNC-retoure -satisfy-> REQ-porto\n',
    );

    // Schritt 4: Commit gegen heute — was nicht auflöst, weist das Bild als weggefallen aus, Element wie Pfeil.
    const aenderung = await zeige({
      freigabe: { elemente: [...ALLE, 'FUNC-retoure'] },
      basis: { art: 'commit', name: 'Vorher', ref: host.commit },
      vergleich: heute,
    });
    const weg = await ohneTreffer(aenderung.kennungen);
    expect(weg).toEqual(['FUNC-versand', 'FUNC-versand -satisfy-> REQ-porto']);
    expect(weg.map((k) => markeVon(aenderung.baum, k))).toEqual(['weggefallen', 'weggefallen']);
    expect([markeVon(aenderung.baum, 'FUNC-lager'), markeVon(aenderung.baum, 'FUNC-retoure')]).toEqual(['geaendert', 'hinzugekommen']);

    // Schritt 5: ein Vorschlag auf heute — was nicht auflöst, ist Vorschlag; Geändertes und Gelöschtes hat heute noch Treffer.
    const vorschlag = await zeige({
      freigabe: { elemente: ['FUNC-kasse', 'REQ-bestand', 'REQ-retoure', 'TEST-bestand'] },
      basis: heute,
      vergleich: {
        art: 'vorschlag',
        name: 'Umbau',
        aenderungssatz:
          '## Nodes\n### FUNC\n~ FUNC-kasse|Meldet Verkäufe sofort.\n### REQ\n+ REQ-retoure|Ware steht wieder im Bestand. [__name:Retoure gebucht]\n@kinds ["functional"]\n' +
          '### TEST\n- TEST-bestand\n\n## Edges\n+ FUNC-kasse -satisfy-> REQ-retoure\n- TEST-bestand -verify-> REQ-bestand\n',
      },
    });
    const erstGeplant = await ohneTreffer(vorschlag.kennungen);
    expect(erstGeplant).toEqual(['FUNC-kasse -satisfy-> REQ-retoure', 'REQ-retoure']);
    expect(erstGeplant.map((k) => markeVon(vorschlag.baum, k))).toEqual(['vorschlag', 'vorschlag']);
    for (const kennung of ['FUNC-kasse', 'TEST-bestand', 'TEST-bestand -verify-> REQ-bestand']) {
      expect(markeVon(vorschlag.baum, kennung), kennung).toBe('vorschlag');
      expect(await frageNach(host, kennung), kennung).toHaveLength(1);
    }

    // Schritt 6: ein fester Stand allein — was es heute nicht mehr gibt, beantwortet die Abfrage mit keinem Treffer.
    const fest = await zeige({ freigabe: { elemente: ALLE }, basis: { art: 'commit', name: 'Vorher', ref: host.commit } });
    expect(await ohneTreffer(fest.kennungen)).toEqual(['FUNC-versand', 'FUNC-versand -satisfy-> REQ-porto']);
    expect(await host.ruf('graph_get_node', { uid: 'FUNC-versand' })).toMatchObject({ node: null });
  }, 60_000);
});
