/**
 * TEST-sicht-wieder-aufrufbar — REQ-sicht-wieder-aufrufbar (CR-GC-1217): was unter einem Namen wiederkommt.
 *
 * Fünf Sichten in einem Wegwerf-Repo: fest (festgehalten und Commit), folgend, und fest mit Vorschlag (festgehalten
 * und Commit). Danach ändert sich das Modell zweimal: erst an einem Element, das der Vorschlag nicht nennt, dann wird
 * der Vorschlag angenommen. Braucht einen Build.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SichtBildSchema, type SichtBild } from '@sigloch/graph-api-core';
import { eigeneTexte, elementeImBild, gruppe, klassen, lies, markenImBild, mitKlasse } from './helpers/sicht-befund.js';
import { starteSichtHost, type SichtHost } from './helpers/sicht-host.js';
import { zug } from './helpers/sicht-nachfrage.js';
import { element, type Modell } from './helpers/sicht-repo.js';

function laden(): Modell {
  return { elements: [element('FUNC-kasse', 'FUNC', 'Kasse'), element('FUNC-lager', 'FUNC', 'Lager'), element('FUNC-versand', 'FUNC', 'Versand')], traces: [] };
}

/** Der Vorschlag legt an, löscht und ändert je ein Element. */
const VORSCHLAG = ['## Nodes', '### FUNC', '+ FUNC-retoure|Nimmt Ware zurück. [__name:Retoure]', '- FUNC-versand', '~ FUNC-lager|Bucht auch Rückläufer.', ''].join('\n');
/** Eine Änderung am Modell, die der Vorschlag nicht nennt. */
const DANEBEN = ['## Nodes', '### FUNC', '~ FUNC-kasse|Kassiert. [__name:Selbstkasse]', ''].join('\n');

const FREIGABE = { elemente: ['FUNC-kasse', 'FUNC-lager', 'FUNC-retoure', 'FUNC-versand'] };

const FEST = ['fest', 'fest-commit'];
const MIT_VORSCHLAG = ['vorschlag-fest', 'vorschlag-commit'];
const NAMEN = [...FEST, 'folgt', ...MIT_VORSCHLAG];

type Bilder = Record<string, SichtBild>;

describe('TEST-sicht-wieder-aufrufbar', () => {
  let host: SichtHost;
  /** Je Name das Bild unmittelbar nach der Ablage, nach der Änderung daneben und nach der Annahme. */
  let abgelegt: Bilder;
  let daneben: Bilder;
  let angenommen: Bilder;
  /** Was `zeigen` mit der Definition der folgenden Sicht nach jeder Änderung liefert: der heutige Stand. */
  const heute: SichtBild[] = [];

  const sicht = <T>(anfrage: Record<string, unknown>): Promise<T> => host.ruf<T>('graph_sicht', { anfrage });
  const bild = async (anfrage: Record<string, unknown>): Promise<SichtBild> => SichtBildSchema.parse(await sicht(anfrage));
  const rufeAlle = async (): Promise<Bilder> => {
    const bilder: Bilder = {};
    for (const name of NAMEN) bilder[name] = await bild({ art: 'aufrufen', name });
    return bilder;
  };

  beforeAll(async () => {
    host = await starteSichtHost(laden());
    const basisHeute = { art: 'heute', name: 'Damals' };
    const basisCommit = { art: 'commit', name: 'Damals', ref: host.commit };
    const vergleich = { art: 'vorschlag', name: 'Umbau', aenderungssatz: VORSCHLAG };
    const ablagen: Record<string, [Record<string, unknown>, boolean]> = {
      fest: [{ basis: basisHeute }, true],
      'fest-commit': [{ basis: basisCommit }, false],
      folgt: [{ basis: basisHeute }, false],
      'vorschlag-fest': [{ basis: basisHeute, vergleich }, true],
      'vorschlag-commit': [{ basis: basisCommit, vergleich }, false],
    };
    for (const name of NAMEN) {
      const [staende, festhalten] = ablagen[name]!;
      const antwort = await sicht({ art: 'ablegen', name, definition: { freigabe: FREIGABE, ...staende }, festhalten });
      expect(antwort).toMatchObject({ art: 'abgelegt', name });
    }
    const folgt = { art: 'zeigen', definition: { freigabe: FREIGABE, basis: basisHeute } };
    abgelegt = await rufeAlle();
    await zug(host, DANEBEN);
    daneben = await rufeAlle();
    heute.push(await bild(folgt));
    await zug(host, VORSCHLAG);
    angenommen = await rufeAlle();
    heute.push(await bild(folgt));
  }, 60_000);

  afterAll(async () => {
    await host?.schliessen();
  });

  const kopf = (b: SichtBild): string[] => mitKlasse(lies(b.svg), 'sicht-kopf').map((t) => t.text);
  const hinweis = (b: SichtBild): string[] => mitKlasse(lies(b.svg), 'sicht-hinweis').map((t) => t.text);

  it('die feste Sicht ergibt byteweise das Bild von der Ablage, was auch immer sich am Modell ändert', () => {
    for (const name of FEST) {
      expect(daneben[name], name).toEqual(abgelegt[name]);
      expect(angenommen[name], name).toEqual(abgelegt[name]);
    }
  });

  it('die folgende Sicht ergibt das Bild des heutigen Stands', () => {
    expect(daneben.folgt).toEqual(heute[0]);
    expect(angenommen.folgt).toEqual(heute[1]);
    expect(daneben.folgt!.svg).not.toBe(abgelegt.folgt!.svg);
    expect(elementeImBild(lies(angenommen.folgt!.svg))).toEqual(['FUNC-kasse', 'FUNC-lager', 'FUNC-retoure']);
  });

  it('der Kopf nennt an jedem Stand außer dem Vorschlag, ob er folgt oder fest ist', () => {
    for (const bilder of [abgelegt, angenommen]) {
      expect(kopf(bilder.folgt!)).toEqual(['Damals · heute · folgt dem Modell']);
      expect(kopf(bilder.fest!)).toEqual(['Damals · gespeichert · fester Stand']);
      expect(kopf(bilder['fest-commit']!)).toEqual(['Damals · Commit · fester Stand']);
      expect(kopf(bilder['vorschlag-fest']!)).toEqual(['Damals · gespeichert · fester Stand', 'Umbau · Vorschlag']);
      expect(kopf(bilder['vorschlag-commit']!)).toEqual(['Damals · Commit · fester Stand', 'Umbau · Vorschlag']);
    }
  });

  it('mit Vorschlag, vor der Annahme: offen und byteweise gleich, auch wenn sich daneben etwas ändert', () => {
    for (const name of MIT_VORSCHLAG) {
      expect(daneben[name], name).toEqual(abgelegt[name]);
      expect(abgelegt[name]!.staende[1], name).toMatchObject({ vorschlag: 'offen' });
      expect(hinweis(abgelegt[name]!), name).toEqual(['Vorschlag, nicht im Modell']);
    }
  });

  it('mit Vorschlag, nach der Annahme: als übernommen ausgewiesen, mit denselben Elementen', () => {
    for (const name of MIT_VORSCHLAG) {
      const nachher = angenommen[name]!;
      expect(nachher.staende[1], name).toMatchObject({ vorschlag: 'uebernommen' });
      expect(hinweis(nachher), name).toEqual(['Vorschlag ist übernommen']);
      expect(elementeImBild(lies(nachher.svg)), name).toEqual(elementeImBild(lies(abgelegt[name]!.svg)));
      expect(nachher.fehlend, name).toEqual([]);
    }
  });

  /** Nach der Annahme trägt das Element im Bild seine Marke gegen den festen Basisstand, als Attribut und als Wort. */
  const erwarte = (uid: string, marke: string, wort: string) => {
    for (const name of MIT_VORSCHLAG) {
      const baum = lies(angenommen[name]!.svg);
      expect(markenImBild(baum).elemente[uid], name).toBe(marke);
      expect(eigeneTexte(gruppe(baum, uid)).filter((t) => klassen(t).includes('sicht-marke')).map((t) => t.text), name).toEqual([wort]);
      // Genau die drei Elemente des Vorschlags sind ausgezeichnet: die Änderung daneben gehört nicht zum festen Stand.
      expect(Object.keys(markenImBild(baum).elemente).sort(), name).toEqual(['FUNC-lager', 'FUNC-retoure', 'FUNC-versand']);
    }
  };

  it('nach der Annahme steht das angelegte Element weiter als „neu" im Bild', () => {
    erwarte('FUNC-retoure', 'hinzugekommen', 'neu');
  });

  it('nach der Annahme steht das gelöschte Element weiter als „entfällt" im Bild', () => {
    erwarte('FUNC-versand', 'weggefallen', 'entfällt');
  });

  it('nach der Annahme steht das geänderte Element weiter als „geändert" im Bild', () => {
    erwarte('FUNC-lager', 'geaendert', 'geändert');
  });
});
