/**
 * Hilfen der Abnahmen „Zum Bild nachfragen" (CR-GC-1216): ein Probe-Laden, die Nachfrage zu einer Kennung des Bilds
 * über die Lesewerkzeuge des Hosts und der Zug durch sein Gate. Keine Mocks, keine Testdatei.
 *
 * @author andreas@siglochconsulting
 */
import type { SichtHost } from './sicht-host.js';
import { element, kante, type Modell } from './sicht-repo.js';

/** Ein Laden: Kasse und Lager sind das Modul Laden, der Versand steht außerhalb. */
export function ladenMitModul(): Modell {
  return {
    elements: [
      element('MOD-laden', 'MOD', 'Laden'),
      element('FUNC-kasse', 'FUNC', 'Kasse'),
      element('FUNC-lager', 'FUNC', 'Lager'),
      element('FUNC-versand', 'FUNC', 'Versand'),
      element('FLOW-verkauf', 'FLOW', 'Verkauf'),
      element('FLOW-lieferung', 'FLOW', 'Lieferung'),
      element('FLOW-avis', 'FLOW', 'Avis'),
      element('REQ-bestand', 'REQ', 'Bestand stimmt', { kinds: ['functional'] }),
      element('REQ-porto', 'REQ', 'Porto stimmt', { kinds: ['functional'] }),
      element('TEST-bestand', 'TEST', 'Bestandsprobe'),
    ],
    traces: [
      kante('FUNC-kasse', 'allocate', 'MOD-laden'),
      kante('FUNC-lager', 'allocate', 'MOD-laden'),
      kante('FUNC-kasse', 'io', 'FLOW-verkauf'),
      kante('FLOW-verkauf', 'io', 'FUNC-lager'),
      kante('FUNC-lager', 'io', 'FLOW-lieferung'),
      kante('FLOW-lieferung', 'io', 'FUNC-versand'),
      kante('FUNC-lager', 'io', 'FLOW-avis'),
      kante('FLOW-avis', 'io', 'FUNC-versand'),
      kante('FUNC-kasse', 'satisfy', 'REQ-bestand'),
      kante('FUNC-lager', 'satisfy', 'REQ-bestand'),
      kante('FUNC-versand', 'satisfy', 'REQ-porto'),
      kante('TEST-bestand', 'verify', 'REQ-bestand'),
    ],
  };
}

/** Freigabe der Verschachtelung: die Zuordnung zeigt vom Kind zum Modul. */
export const IM_MODUL = [{ art: 'allocate', eltern: 'ziel' }];

export interface Knoten {
  uid: string;
  name: string;
}

/**
 * Die Nachfrage zu einer Kennung des Bilds: `A -art-> B` über die Kanten an A, jede andere (Element, Fluss) über den
 * Knoten. Gibt die Treffer zurück; eine Kennung, die das Modell heute nicht hat, ergibt keinen und keinen Fehler.
 */
export async function frageNach(host: SichtHost, kennung: string): Promise<unknown[]> {
  const teile = /^(\S+) -(\S+)-> (\S+)$/.exec(kennung);
  if (!teile) {
    const { node } = await host.ruf<{ node: Knoten | null }>('graph_get_node', { uid: kennung });
    return node === null ? [] : [node];
  }
  const [, von, art, nach] = teile;
  const { edges } = await host.ruf<{ edges: { targetId: string }[] }>('graph_get_edges', { uid: von, edgeType: art, direction: 'out' });
  return edges.filter((e) => e.targetId === nach);
}

export async function zug(host: SichtHost, formatE: string): Promise<void> {
  const antwort = await host.ruf<{ success: boolean; violations: unknown[] }>('graph_mutate', { formatE, consumerId: 'systemtest-sicht' });
  if (!antwort.success) throw new Error(`Zug abgelehnt: ${formatE}\n${JSON.stringify(antwort.violations)}`);
}
