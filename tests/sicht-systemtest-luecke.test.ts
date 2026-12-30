/**
 * TEST-systemtest-luecke-sehen — der Use Case Lücken sehen, Schritt für Schritt als Nutzer (CR-GC-1215).
 *
 * Der Auftraggeber sieht, was dem Modell fehlt: ein Änderungssatz, noch nicht angewendet, geht als Vorschlag in
 * `graph_sicht` eines Wegwerf-Hosts. Das Bild zeigt auch Elemente, die das Modell nicht hat, getrennt vom Bestand.
 * Verwerfen heißt: kein Zug. Annehmen heißt: derselbe Änderungssatz geht durch das Gate. Das Modell ist erfunden
 * (keine Kundendaten). Braucht einen Build.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SichtBildSchema, type SichtBild } from '@sigloch/graph-api-core';
import { isAlive } from '../src/surface/gve-sessions.js';
import { eigeneTexte, elementeImBild, gruppe, kantenImBild, klassen, lies, markenImBild, mitKlasse, type Knoten } from './helpers/sicht-befund.js';
import { starteSichtHost, type SichtHost } from './helpers/sicht-host.js';
import { MODELLDATEI, element, kante, type Modell } from './helpers/sicht-repo.js';

/** Ein Laden, dem etwas fehlt: die Porto-Anforderung hat keinen Test, die Retoure gibt es gar nicht. */
function laden(): Modell {
  return {
    elements: [
      element('FUNC-lager', 'FUNC', 'Lager'),
      element('FUNC-versand', 'FUNC', 'Versand'),
      element('REQ-bestand', 'REQ', 'Bestand stimmt', { kinds: ['functional'] }),
      element('REQ-porto', 'REQ', 'Porto stimmt', { kinds: ['functional'] }),
      element('TEST-bestand', 'TEST', 'Bestandsprobe'),
    ],
    traces: [
      kante('FUNC-lager', 'satisfy', 'REQ-bestand'),
      kante('FUNC-versand', 'satisfy', 'REQ-porto'),
      kante('TEST-bestand', 'verify', 'REQ-bestand'),
    ],
  };
}

const VORSCHLAG = [
  '## Nodes',
  '### FUNC',
  '+ FUNC-retoure|Nimmt Ware zurück. [__name:Retoure]',
  '~ FUNC-lager|Führt den Bestand und bucht Rückläufer.',
  '### REQ',
  '+ REQ-retoure|Zurückgegebene Ware steht wieder im Bestand. [__name:Retoure gebucht]',
  '@kinds ["functional"]',
  '### TEST',
  '+ TEST-porto|Prüft das Porto. [__name:Portoprobe]',
  '+ TEST-retoure|Prüft die Buchung einer Retoure. [__name:Retourenprobe]',
  '',
  '## Edges',
  '+ FUNC-retoure -satisfy-> REQ-retoure',
  '+ TEST-porto -verify-> REQ-porto',
  '+ TEST-retoure -verify-> REQ-retoure',
  '',
].join('\n');

/** Der löschende Vorschlag: die Retoure geht samt Anforderung und Test wieder. */
const RUECKBAU = [
  '## Nodes',
  '### FUNC',
  '- FUNC-retoure',
  '### REQ',
  '- REQ-retoure',
  '### TEST',
  '- TEST-retoure',
  '',
  '## Edges',
  '- FUNC-retoure -satisfy-> REQ-retoure',
  '- TEST-retoure -verify-> REQ-retoure',
  '',
].join('\n');
const WEG = ['FUNC-retoure', 'REQ-retoure', 'TEST-retoure'];

const NEU = ['FUNC-retoure', 'REQ-retoure', 'TEST-porto', 'TEST-retoure'];
const NEUE_KANTEN = ['FUNC-retoure -satisfy-> REQ-retoure', 'TEST-porto -verify-> REQ-porto', 'TEST-retoure -verify-> REQ-retoure'];
const BESTAND = ['FUNC-lager', 'FUNC-versand', 'REQ-bestand', 'REQ-porto', 'TEST-bestand'];
const FREIGABE = [...BESTAND, ...NEU].sort();

interface Element {
  uid: string;
  name: string;
  description?: string;
}
interface Kante {
  sourceId: string;
  edgeType: string;
  targetId: string;
}

describe('TEST-systemtest-luecke-sehen', () => {
  let host: SichtHost;

  beforeAll(async () => {
    host = await starteSichtHost(laden());
  }, 60_000);

  afterAll(async () => {
    await host?.schliessen();
    if (host) expect(isAlive(host.pid), 'der Wegwerf-Host ist beendet').toBe(false);
  });

  /** Das Modell, wie es die Werkzeuge des Hosts heute nennen (jedes Element im vollen Wortlaut), samt Exportdatei. */
  const modell = async () => {
    const liste = (await host.ruf<{ nodes: Element[] }>('graph_elements', { format: 'json' })).nodes;
    const elemente = await Promise.all(liste.map(async ({ uid }) => (await host.ruf<{ node: Element }>('graph_get_node', { uid })).node));
    const kanten = (await host.ruf<{ edges: Kante[] }>('graph_get_edges', {})).edges;
    return {
      elemente: new Map(elemente.map((e) => [e.uid, e])),
      kanten: kanten.map((k) => `${k.sourceId} -${k.edgeType}-> ${k.targetId}`).sort(),
      datei: readFileSync(join(host.repo, MODELLDATEI), 'utf8'),
    };
  };

  const zeige = async (mitVorschlag: boolean, aenderungssatz = VORSCHLAG): Promise<{ bild: SichtBild; baum: Knoten }> => {
    const antwort = await host.ruf('graph_sicht', {
      anfrage: {
        art: 'zeigen',
        definition: {
          freigabe: { elemente: FREIGABE },
          basis: { art: 'heute', name: 'Heute' },
          ...(mitVorschlag ? { vergleich: { art: 'vorschlag', name: 'Ergänzung', aenderungssatz } } : {}),
        },
      },
    });
    const bild = SichtBildSchema.parse(antwort);
    return { bild, baum: lies(bild.svg) };
  };

  it('Frage „Was fehlt dem Laden?": der Vorschlag steht getrennt im Bild, Verwerfen lässt nichts zurück, Annehmen bringt genau das Gezeigte', async () => {
    expect(existsSync(join(host.repo, '.graphcode', 'owner.lock')), 'der Host gehört dem Wegwerf-Repo').toBe(true);

    // Schritt 1: die Lücke am Modell feststellen.
    const vorher = await modell();
    expect(vorher.kanten.filter((k) => k.endsWith('-verify-> REQ-porto')), 'dem Porto fehlt der Test').toEqual([]);
    expect(NEU.filter((uid) => vorher.elemente.has(uid)), 'das Vorgeschlagene gibt es nicht').toEqual([]);

    // Schritt 2: den Vorschlag ansehen — ein Ruf, ein Bild.
    const offen = await zeige(true);
    expect(offen.bild.staende).toEqual([
      { art: 'heute', name: 'Heute' },
      { art: 'vorschlag', name: 'Ergänzung', vorschlag: 'offen' },
    ]);
    expect(offen.bild.fehlend).toEqual([]);
    expect(elementeImBild(offen.baum), 'auch was das Modell noch nicht hat').toEqual(FREIGABE);

    // Getrennt vom Bestand: was der Vorschlag bringt, ist als Vorschlag ausgezeichnet, der Bestand nicht.
    expect(markenImBild(offen.baum)).toEqual({
      elemente: Object.fromEntries([...NEU, 'FUNC-lager'].map((uid) => [uid, 'vorschlag'])),
      kanten: Object.fromEntries(NEUE_KANTEN.map((k) => [k, 'vorschlag'])),
    });
    // Und als Wort lesbar, nicht nur als Farbe.
    const wort = (baum: Knoten, uid: string): string[] => eigeneTexte(gruppe(baum, uid)).filter((t) => klassen(t).includes('sicht-marke')).map((t) => t.text);
    for (const uid of NEU) expect(wort(offen.baum, uid), uid).toEqual(['neu']);
    expect(wort(offen.baum, 'FUNC-lager')).toEqual(['geändert']);
    expect(mitKlasse(offen.baum, 'sicht-hinweis').map((t) => t.text)).toEqual(['Vorschlag, nicht im Modell']);
    expect(mitKlasse(offen.baum, 'sicht-kopf').map((t) => t.text)).toEqual(['Heute · heute · folgt dem Modell', 'Ergänzung · Vorschlag']);

    // Schritt 3, Verwerfen: kein Zug. Das Modell ist nach dem Ansehen dasselbe, der Stand heute kennt nichts davon.
    expect(await modell()).toEqual(vorher);
    const ohne = await zeige(false);
    expect([...ohne.bild.fehlend].sort()).toEqual(NEU);
    expect(elementeImBild(ohne.baum)).toEqual(BESTAND);
    expect(markenImBild(ohne.baum)).toEqual({ elemente: {}, kanten: {} });

    // Schritt 4, Annehmen: derselbe Änderungssatz durch das Gate.
    const zug = await host.ruf<{ success: boolean; violations: unknown[] }>('graph_mutate', { formatE: VORSCHLAG, consumerId: 'systemtest-sicht' });
    expect(zug.success, JSON.stringify(zug.violations)).toBe(true);

    // Schritt 5: dieselbe Anfrage noch einmal — übernommen, ohne Marken.
    const danach = await zeige(true);
    expect(danach.bild.staende[1]).toEqual({ art: 'vorschlag', name: 'Ergänzung', vorschlag: 'uebernommen' });
    expect(markenImBild(danach.baum)).toEqual({ elemente: {}, kanten: {} });
    expect(mitKlasse(danach.baum, 'sicht-hinweis').map((t) => t.text)).toEqual(['Vorschlag ist übernommen']);
    expect(elementeImBild(danach.baum)).toEqual(elementeImBild(offen.baum));
    expect(kantenImBild(danach.baum)).toEqual(kantenImBild(offen.baum));

    // Im Modell steht genau das Gezeigte: dazugekommen ist, was ausgezeichnet war, und nichts anderes.
    const nachher = await modell();
    expect([...nachher.elemente.keys()].sort()).toEqual([...vorher.elemente.keys(), ...NEU].sort());
    expect(nachher.kanten).toEqual([...vorher.kanten, ...NEUE_KANTEN].sort());
    expect(nachher.kanten).toEqual(kantenImBild(offen.baum));
    for (const uid of FREIGABE) {
      expect(mitKlasse(gruppe(offen.baum, uid), 'sicht-name')[0]!.text, uid).toBe(nachher.elemente.get(uid)!.name);
    }
    expect(nachher.elemente.get('FUNC-lager')!.description).toBe('Führt den Bestand und bucht Rückläufer.');

    // Schritt 6: ein löschender Vorschlag — er steht als „entfällt" im Bild, das Modell bleibt.
    const rueckbau = await zeige(true, RUECKBAU);
    expect(rueckbau.bild.staende[1]).toMatchObject({ vorschlag: 'offen' });
    expect(Object.keys(markenImBild(rueckbau.baum).elemente).sort()).toEqual(WEG);
    for (const uid of WEG) expect(wort(rueckbau.baum, uid), uid).toEqual(['entfällt']);
    expect(await modell()).toEqual(nachher);

    // Schritt 7: angenommen — dieselbe Anfrage zeigt ihn übernommen, ohne Marken.
    const weg = await host.ruf<{ success: boolean; violations: unknown[] }>('graph_mutate', { formatE: RUECKBAU, consumerId: 'systemtest-sicht' });
    expect(weg.success, JSON.stringify(weg.violations)).toBe(true);
    const abgebaut = await zeige(true, RUECKBAU);
    expect(abgebaut.bild.staende[1]).toMatchObject({ vorschlag: 'uebernommen' });
    expect(markenImBild(abgebaut.baum)).toEqual({ elemente: {}, kanten: {} });
    const zuletzt = await modell();
    expect(WEG.filter((uid) => zuletzt.elemente.has(uid))).toEqual([]);
  }, 60_000);
});
