/**
 * TEST-systemtest-zusammenhang-sehen — der Use Case Zusammenhang sehen, Schritt für Schritt als Nutzer (CR-GC-1213).
 *
 * Der Auftraggeber stellt eine Frage zum Aufbau; die Antwort entsteht allein über die Werkzeuge eines laufenden
 * Hosts auf einem Wegwerf-Repo: Elemente finden, Umgebung abfragen, freigeben, ein Ruf von `graph_sicht`. Das Bild
 * zeigt genau die freigegebenen Elemente und Kanten mit ihren Kennungen. Das Modell ist erfunden (keine Kundendaten).
 * Braucht einen Build.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SichtBildSchema, type SichtBild } from '@sigloch/graph-api-core';
import { isAlive } from '../src/surface/gve-sessions.js';
import { alle, gruppe, lies, mitKlasse, type Knoten } from './helpers/sicht-befund.js';
import { starteSichtHost, type SichtHost } from './helpers/sicht-host.js';
import { element, kante, type Modell } from './helpers/sicht-repo.js';

/** Ein Laden: die Kasse meldet Verkäufe an das Lager, das Lager liefert Ware an den Versand. */
function laden(): Modell {
  return {
    elements: [
      element('FUNC-kasse', 'FUNC', 'Kasse'),
      element('FUNC-lager', 'FUNC', 'Lager'),
      element('FUNC-versand', 'FUNC', 'Versand'),
      element('FLOW-verkauf', 'FLOW', 'Verkauf'),
      element('FLOW-lieferung', 'FLOW', 'Lieferung'),
      element('REQ-bestand', 'REQ', 'Bestand stimmt', { kinds: ['functional'] }),
      element('REQ-porto', 'REQ', 'Porto stimmt', { kinds: ['functional'] }),
      element('TEST-bestand', 'TEST', 'Bestandsprobe'),
    ],
    traces: [
      kante('FUNC-kasse', 'io', 'FLOW-verkauf'),
      kante('FLOW-verkauf', 'io', 'FUNC-lager'),
      kante('FUNC-lager', 'io', 'FLOW-lieferung'),
      kante('FLOW-lieferung', 'io', 'FUNC-versand'),
      kante('FUNC-lager', 'satisfy', 'REQ-bestand'),
      kante('FUNC-versand', 'satisfy', 'REQ-porto'),
      kante('TEST-bestand', 'verify', 'REQ-bestand'),
    ],
  };
}

interface Elemente {
  nodes: { uid: string; name: string }[];
}
interface Kanten {
  edges: { sourceId: string; targetId: string; edgeType: string }[];
}

/** Die Kennungen aller Elemente, die das Bild zeigt. */
const elementeImBild = (bild: Knoten): string[] =>
  alle(bild)
    .map((k) => k.attrs['data-kennung'])
    .filter((k): k is string => k !== undefined)
    .sort();
/** Die Kennungen aller Kanten, die das Bild zeigt. */
const kantenImBild = (bild: Knoten): string[] => mitKlasse(bild, 'sicht-kante').flatMap((k) => JSON.parse(k.attrs['data-kennungen']) as string[]).sort();

describe('TEST-systemtest-zusammenhang-sehen', () => {
  let host: SichtHost;

  beforeAll(async () => {
    host = await starteSichtHost(laden());
  }, 60_000);

  afterAll(async () => {
    await host?.schliessen();
    if (host) expect(isAlive(host.pid), 'der Wegwerf-Host ist beendet').toBe(false);
  });

  const finde = async (name: string): Promise<string> => {
    const treffer = await host.ruf<Elemente>('graph_elements', { type: 'FUNC', search: name, format: 'json' });
    expect(treffer.nodes, name).toHaveLength(1);
    return treffer.nodes[0]!.uid;
  };
  const kantenAn = (uid: string): Promise<Kanten['edges']> => host.ruf<Kanten>('graph_get_edges', { uid }).then((a) => a.edges);

  const zeige = async (elemente: string[]): Promise<{ bild: SichtBild; baum: Knoten }> => {
    const antwort = await host.ruf('graph_sicht', {
      anfrage: { art: 'zeigen', definition: { freigabe: { elemente }, basis: { art: 'heute', name: 'Heute' } } },
    });
    const bild = SichtBildSchema.parse(antwort);
    return { bild, baum: lies(bild.svg) };
  };

  it('Frage „Wie hängen Kasse und Lager zusammen, und was belegt den Bestand?“: ein Bild aus genau den freigegebenen Elementen und Kanten', async () => {
    expect(existsSync(join(host.repo, '.graphcode', 'owner.lock')), 'der Host gehört dem Wegwerf-Repo').toBe(true);

    // Schritt 1: die in der Frage genannten Teile im Modell finden.
    const kasse = await finde('Kasse');
    const lager = await finde('Lager');

    // Schritt 2: ihre Umgebung abfragen und daraus die Freigabe bilden — der gemeinsame Fluss, die Anforderung, ihr Test.
    const vonKasse = (await kantenAn(kasse)).filter((e) => e.edgeType === 'io' && e.sourceId === kasse).map((e) => e.targetId);
    const amLager = await kantenAn(lager);
    const gemeinsam = amLager.filter((e) => e.edgeType === 'io' && e.targetId === lager && vonKasse.includes(e.sourceId)).map((e) => e.sourceId);
    expect(gemeinsam).toEqual(['FLOW-verkauf']);
    const anforderungen = amLager.filter((e) => e.edgeType === 'satisfy').map((e) => e.targetId);
    const belege = (await Promise.all(anforderungen.map(kantenAn))).flat().filter((e) => e.edgeType === 'verify').map((e) => e.sourceId);
    const freigabe = [kasse, lager, ...anforderungen, ...belege];

    // Schritt 3: ein Ruf, ein Bild, ohne Rückfrage.
    const { bild, baum } = await zeige(freigabe);
    expect(bild.staende).toEqual([{ art: 'heute', name: 'Heute' }]);
    expect(bild.fehlend).toEqual([]);

    // Schritt 4: das Bild gegen die Abfrage des Modells lesen. Eine Kante des Bilds ist eine Modellkante zwischen zwei
    // Freigegebenen oder ein nicht freigegebener Fluss, den ein Freigegebener erzeugt und ein anderer verbraucht.
    const modell = (await host.ruf<Kanten>('graph_get_edges', {})).edges;
    const frei = new Set(freigabe);
    const direkt = modell.filter((e) => frei.has(e.sourceId) && frei.has(e.targetId)).map((e) => `${e.sourceId} -${e.edgeType}-> ${e.targetId}`);
    const fluesse = modell
      .filter((hin) => hin.edgeType === 'io' && frei.has(hin.sourceId) && !frei.has(hin.targetId))
      .filter((hin) => modell.some((weg) => weg.edgeType === 'io' && weg.sourceId === hin.targetId && frei.has(weg.targetId)))
      .map((hin) => hin.targetId);
    const erwartet = [...direkt, ...fluesse].sort();
    expect(erwartet, 'die Abfrage selbst findet die drei Zusammenhänge').toEqual([
      'FLOW-verkauf',
      'FUNC-lager -satisfy-> REQ-bestand',
      'TEST-bestand -verify-> REQ-bestand',
    ]);
    expect(elementeImBild(baum)).toEqual([...freigabe].sort());
    expect(kantenImBild(baum)).toEqual(erwartet);

    // Die Antwort ist lesbar: jedes Element steht mit seinem Namen aus dem Modell da, die Kante nennt ihr Ziel und ihre Art.
    const namen = (await host.ruf<Elemente>('graph_elements', { format: 'json' })).nodes;
    for (const uid of freigabe) {
      expect(mitKlasse(gruppe(baum, uid), 'sicht-name')[0]!.text, uid).toBe(namen.find((n) => n.uid === uid)!.name);
    }
    expect(mitKlasse(gruppe(baum, kasse), 'sicht-kante').map((k) => k.text)).toEqual(['→ Lager · io']);
  }, 60_000);

  it('die Freigabe bestimmt das Bild: nur die Kasse und das Lager ergeben nur ihre Verbindung', async () => {
    const { baum } = await zeige(['FUNC-kasse', 'FUNC-lager']);
    expect(elementeImBild(baum)).toEqual(['FUNC-kasse', 'FUNC-lager']);
    expect(kantenImBild(baum)).toEqual(['FLOW-verkauf']);
  }, 60_000);
});
