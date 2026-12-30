/**
 * TEST-sicht-vorschlag-loeschend — ein löschender Vorschlag zeigt vor der Annahme „entfällt" und gilt nach der
 * Annahme als übernommen, ohne Marken (CR-GC-1229).
 *
 * Wegwerf-Store (Harness mit Kuzu) über einem Wegwerf-Repo; das Bild über `graph_sicht`, die Annahme über
 * `graph_mutate` desselben Registers. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, describe, expect, it } from 'vitest';
import { SichtBildSchema } from '@sigloch/graph-api-core';
import { elementeImBild, lies, markenImBild, mitKlasse } from './helpers/sicht-befund.js';
import { aufraeumen } from './helpers/sicht-repo.js';
import { startHost, type WerkzeugHost } from './helpers/sicht-werkzeug.js';

const hosts: WerkzeugHost[] = [];
afterAll(async () => {
  for (const h of hosts) await h.schliessen();
  aufraeumen();
});

const KNOTEN = '## Nodes\n### FUNC\n- FUNC-a';
const KANTE = '## Edges\n- FUNC-a -satisfy-> REQ-a';
const ZUSATZ = ['## Nodes', '### FUNC', '- FUNC-a', '+ FUNC-b|Erfüllt die Anforderung neu. [__name:Funktion B]', '', '## Edges', '+ FUNC-b -satisfy-> REQ-a'].join('\n');

/** Ein Wegwerf-Host mit Bild (über `graph_sicht`, Basis heute) und Annahme (über das Gate). */
async function aufbau(aenderungssatz: string) {
  const host = await startHost();
  hosts.push(host);
  return {
    async zeige() {
      const antwort = await host.registry['graph_sicht'].handler({
        anfrage: {
          art: 'zeigen',
          definition: {
            freigabe: { elemente: ['FUNC-a', 'FUNC-b', 'REQ-a', 'TEST-a'] },
            basis: { art: 'heute', name: 'Heute' },
            vergleich: { art: 'vorschlag', name: 'Weg damit', aenderungssatz },
          },
        },
      });
      expect(antwort, JSON.stringify(antwort)).not.toMatchObject({ art: 'fehler' });
      const bild = SichtBildSchema.parse(antwort);
      const baum = lies(bild.svg);
      const worte = [...mitKlasse(baum, 'sicht-marke'), ...mitKlasse(baum, 'sicht-kante')].map((t) => t.text).join(' | ');
      return { stand: bild.staende[1], marken: markenImBild(baum), elemente: elementeImBild(baum), worte };
    },
    async annehmen(formatE: string) {
      expect(await host.registry['graph_mutate'].handler({ formatE, consumerId: 'abnahme-sicht' })).toMatchObject({ success: true });
    },
  };
}

describe('TEST-sicht-vorschlag-loeschend', () => {
  it.each([
    ['Knoten löschen', KNOTEN, KNOTEN],
    ['Kante löschen, deren Ende mit wegfällt', `${KNOTEN}\n\n${KANTE}`, `${KNOTEN}\n\n${KANTE}`],
    ['Kante löschen, deren beide Enden bleiben', KANTE, KANTE],
    // der Vorschlag nennt nur die Kante; das Ende ist inzwischen samt Kante aus dem Modell gegangen
    ['Kante löschen ohne Knotenzeile, deren Ende inzwischen fehlt', KANTE, KNOTEN],
  ])('%s: erst „entfällt", angenommen übernommen und ohne Marken', async (_fall, vorschlag, zug) => {
    const sicht = await aufbau(vorschlag);

    const offen = await sicht.zeige();
    expect(offen.stand).toMatchObject({ vorschlag: 'offen' });
    expect(offen.worte).toContain('entfällt');

    await sicht.annehmen(zug);

    const danach = await sicht.zeige();
    expect(danach.stand).toMatchObject({ vorschlag: 'uebernommen' });
    expect(danach.marken).toEqual({ elemente: {}, kanten: {} });
    expect(danach.worte).not.toContain('entfällt');
  }, 60_000);

  it('gemischt: der vollzogene Löschzug ist still, der offene Zusatz bleibt als Vorschlag', async () => {
    const sicht = await aufbau(ZUSATZ);
    await sicht.annehmen(KNOTEN);

    const bild = await sicht.zeige();
    expect(bild.stand).toMatchObject({ vorschlag: 'offen' });
    expect(bild.marken).toEqual({ elemente: { 'FUNC-b': 'vorschlag' }, kanten: { 'FUNC-b -satisfy-> REQ-a': 'vorschlag' } });
    expect(bild.elemente).toEqual(['FUNC-b', 'REQ-a', 'TEST-a']);
  }, 60_000);
});
