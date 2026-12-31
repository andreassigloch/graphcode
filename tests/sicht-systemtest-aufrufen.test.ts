/**
 * TEST-systemtest-sicht-aufrufen — der Use Case Sicht wieder aufrufen, Schritt für Schritt als Nutzer (CR-GC-1217).
 *
 * Der Auftraggeber legt zwei Sichten auf denselben Laden ab, eine feste (festhalten) und eine folgende, kommt nach
 * einem Neustart des Hosts wieder, ändert das Modell durch das Gate und ruft beide unter ihrem Namen auf. Das Modell
 * ist erfunden (keine Kundendaten). Braucht einen Build.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SichtBildSchema, type SichtBild } from '@sigloch/graph-api-core';
import { isAlive } from '../src/surface/gve-sessions.js';
import { elementeImBild, gruppe, lies, mitKlasse } from './helpers/sicht-befund.js';
import { starteSichtHost, type SichtHost } from './helpers/sicht-host.js';
import { frageNach, zug } from './helpers/sicht-nachfrage.js';
import { element, kante, type Modell } from './helpers/sicht-repo.js';

function laden(): Modell {
  return {
    elements: [element('FUNC-kasse', 'FUNC', 'Kasse'), element('FUNC-lager', 'FUNC', 'Lager'), element('FUNC-versand', 'FUNC', 'Versand'), element('FLOW-verkauf', 'FLOW', 'Verkauf')],
    traces: [kante('FUNC-kasse', 'io', 'FLOW-verkauf'), kante('FLOW-verkauf', 'io', 'FUNC-lager')],
  };
}

/** Die Änderung nach dem Ablegen: das Lager heißt anders, der Versand fällt weg, die Retoure kommt dazu. */
const AENDERUNG = ['## Nodes', '### FUNC', '~ FUNC-lager|Führt den Bestand. [__name:Hochlager]', '- FUNC-versand', '+ FUNC-retoure|Nimmt Ware zurück. [__name:Retoure]', ''].join('\n');

/** Die Frage gibt auch die Retoure frei, die es beim Ablegen noch nicht gibt. */
const DEFINITION = {
  freigabe: { elemente: ['FUNC-kasse', 'FUNC-lager', 'FUNC-retoure', 'FUNC-versand'] },
  basis: { art: 'heute', name: 'Laden' },
};

describe('TEST-systemtest-sicht-aufrufen', () => {
  let host: SichtHost;

  beforeAll(async () => {
    host = await starteSichtHost(laden());
  }, 60_000);

  afterAll(async () => {
    await host?.schliessen();
    if (host) expect(isAlive(host.pid), 'der Wegwerf-Host ist beendet').toBe(false);
  });

  const sicht = <T>(anfrage: Record<string, unknown>): Promise<T> => host.ruf<T>('graph_sicht', { anfrage });
  const aufrufen = async (name: string): Promise<SichtBild> => SichtBildSchema.parse(await sicht({ art: 'aufrufen', name }));
  const kopf = (bild: SichtBild): string[] => mitKlasse(lies(bild.svg), 'sicht-kopf').map((t) => t.text);
  const nameIm = (bild: SichtBild, uid: string): string => mitKlasse(gruppe(lies(bild.svg), uid), 'sicht-name')[0]!.text;

  it('Frage „Zeig mir die Sicht von damals und die von heute": beide kommen nach dem Neustart unter ihrem Namen wieder, nur die folgende zeigt die Änderung', async () => {
    expect(existsSync(join(host.repo, '.graphcode', 'owner.lock')), 'der Host gehört dem Wegwerf-Repo').toBe(true);

    // Schritt 1: dieselbe Frage zweimal ablegen, einmal festgehalten, einmal folgend.
    for (const [name, festhalten] of [['laden-fest', true], ['laden-folgt', false]] as const) {
      expect(await sicht({ art: 'ablegen', name, definition: DEFINITION, festhalten })).toMatchObject({ art: 'abgelegt', name, ersetzt: false });
    }
    const festVorher = await aufrufen('laden-fest');
    const folgtVorher = await aufrufen('laden-folgt');

    // Schritt 2: später wiederkommen — ein neuer Host über demselben Repo kennt beide Namen.
    const alt = host.pid;
    await host.neuStarten();
    expect(isAlive(alt), 'der erste Host ist beendet').toBe(false);
    expect(host.pid).not.toBe(alt);
    expect(await aufrufen('laden-fest')).toEqual(festVorher);
    expect(await aufrufen('laden-folgt')).toEqual(folgtVorher);

    // Schritt 3: das Modell ändert sich durch das Gate.
    await zug(host, AENDERUNG);
    expect(await frageNach(host, 'FUNC-versand')).toEqual([]);

    // Schritt 4: die folgende Sicht zeigt den neuen Stand.
    const folgt = await aufrufen('laden-folgt');
    expect(folgt.staende).toEqual([{ art: 'heute', name: 'Laden' }]);
    expect(kopf(folgt)).toEqual(['Laden · heute · folgt dem Modell']);
    expect(elementeImBild(lies(folgt.svg))).toEqual(['FUNC-kasse', 'FUNC-lager', 'FUNC-retoure']);
    expect(nameIm(folgt, 'FUNC-lager')).toBe('Hochlager');
    expect(folgt.fehlend).toEqual(['FUNC-versand']);

    // Schritt 5: die feste Sicht zeigt den alten Stand, unverändert.
    const fest = await aufrufen('laden-fest');
    expect(fest).toEqual(festVorher);
    expect(fest.staende).toEqual([{ art: 'gespeichert', name: 'Laden' }]);
    expect(kopf(fest)).toEqual(['Laden · gespeichert · fester Stand']);
    expect(elementeImBild(lies(fest.svg))).toEqual(['FUNC-kasse', 'FUNC-lager', 'FUNC-versand']);
    expect(nameIm(fest, 'FUNC-lager')).toBe('Lager');
    expect(fest.fehlend).toEqual(['FUNC-retoure']);
  }, 60_000);
});
