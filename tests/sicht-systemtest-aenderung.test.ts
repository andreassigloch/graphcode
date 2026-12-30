/**
 * TEST-systemtest-aenderung-sehen — der Use Case Änderung sehen, Schritt für Schritt als Nutzer (CR-GC-1214).
 *
 * Das Modell eines Wegwerf-Repos ist committet; dann ändern drei Züge es durch das Gate des laufenden Hosts
 * (hinzufügen, löschen, ändern). Der Auftraggeber fragt, was sich seit dem Commit geändert hat; die Antwort ist ein
 * Ruf von `graph_sicht` mit dem Commit als Basis und heute als Vergleich. Das Modell ist erfunden (keine
 * Kundendaten). Braucht einen Build.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SichtBildSchema, type SichtBild } from '@sigloch/graph-api-core';
import { isAlive } from '../src/surface/gve-sessions.js';
import { eigeneTexte, gruppe, klassen, lies, markenImBild, mitKlasse, type Knoten } from './helpers/sicht-befund.js';
import { starteSichtHost, type SichtHost } from './helpers/sicht-host.js';
import { MODELLDATEI, element, git, kante, type Modell } from './helpers/sicht-repo.js';

/** Ein Laden: die Kasse meldet Verkäufe an das Lager, das Lager liefert Ware an den Versand. */
function laden(): Modell {
  return {
    elements: [
      element('FUNC-kasse', 'FUNC', 'Kasse'),
      element('FUNC-lager', 'FUNC', 'Lager'),
      element('FUNC-versand', 'FUNC', 'Versand'),
      element('FLOW-verkauf', 'FLOW', 'Verkauf'),
      element('FLOW-lieferung', 'FLOW', 'Lieferung'),
    ],
    traces: [
      kante('FUNC-kasse', 'io', 'FLOW-verkauf'),
      kante('FLOW-verkauf', 'io', 'FUNC-lager'),
      kante('FUNC-lager', 'io', 'FLOW-lieferung'),
      kante('FLOW-lieferung', 'io', 'FUNC-versand'),
    ],
  };
}

interface Elemente {
  nodes: { uid: string }[];
}
interface Zug {
  success: boolean;
  violations: unknown[];
}

describe('TEST-systemtest-aenderung-sehen', () => {
  let host: SichtHost;

  beforeAll(async () => {
    host = await starteSichtHost(laden());
  }, 60_000);

  afterAll(async () => {
    await host?.schliessen();
    if (host) expect(isAlive(host.pid), 'der Wegwerf-Host ist beendet').toBe(false);
  });

  const funktionenHeute = async (): Promise<string[]> =>
    (await host.ruf<Elemente>('graph_elements', { type: 'FUNC', format: 'json' })).nodes.map((n) => n.uid);

  /** Die Funktionen, die der Stand eines Commits führt: der Auftraggeber liest ihn aus der Versionsverwaltung. */
  const funktionenIm = (commit: string): string[] =>
    (JSON.parse(git(host.repo, 'show', `${commit}:${MODELLDATEI}`)) as { elements: { id: string; type: string }[] }).elements
      .filter((e) => e.type === 'FUNC')
      .map((e) => e.id);

  const zug = async (formatE: string): Promise<void> => {
    const antwort = await host.ruf<Zug>('graph_mutate', { formatE, consumerId: 'systemtest-sicht' });
    expect(antwort.success, `${formatE}\n${JSON.stringify(antwort.violations)}`).toBe(true);
  };

  /** Die Frage „was hat sich seit diesem Commit geändert?" als ein Ruf: Funktionen von damals und heute freigegeben. */
  const frage = async (commit: string): Promise<{ bild: SichtBild; baum: Knoten }> => {
    const elemente = [...new Set([...funktionenIm(commit), ...(await funktionenHeute())])];
    const antwort = await host.ruf('graph_sicht', {
      anfrage: {
        art: 'zeigen',
        definition: {
          freigabe: { elemente },
          basis: { art: 'commit', name: 'Vor dem Umbau', ref: commit },
          vergleich: { art: 'heute', name: 'Heute' },
        },
      },
    });
    const bild = SichtBildSchema.parse(antwort);
    return { bild, baum: lies(bild.svg) };
  };

  it('Frage „Was hat sich seit dem Commit geändert?": neu, entfallen und geändert stehen mit ihrer Marke im Bild, sonst nichts', async () => {
    expect(existsSync(join(host.repo, '.graphcode', 'owner.lock')), 'der Host gehört dem Wegwerf-Repo').toBe(true);
    const commit = git(host.repo, 'rev-parse', 'HEAD').trim();
    expect(commit).toBe(host.commit);

    // Vor den Zügen: dieselbe Frage zeigt den Laden ohne jede Marke.
    const vorher = await frage(commit);
    expect(markenImBild(vorher.baum)).toEqual({ elemente: {}, kanten: {} });

    // Schritt 1: drei Züge durch das Gate — eine Funktion kommt hinzu, eine entfällt, eine wird geändert.
    await zug(
      '## Nodes\n### FUNC\n+ FUNC-retoure|Nimmt Ware zurück. [__name:Retoure]\n' +
        '### FLOW\n+ FLOW-ruecklauf|Zurückgegebene Ware. [__name:Ruecklauf]\n' +
        '### SCHEMA\n+ SCHEMA-ruecklauf|Vertrag des Rücklaufs. [__name:Ruecklaufschein]\n' +
        '\n## Edges\n+ FUNC-retoure -io-> FLOW-ruecklauf\n+ FLOW-ruecklauf -io-> FUNC-lager\n+ FLOW-ruecklauf -relation-> SCHEMA-ruecklauf\n',
    );
    await zug('## Nodes\n### FUNC\n- FUNC-versand\n');
    await zug('## Nodes\n### FUNC\n~ FUNC-lager|Führt den Bestand und bucht Rückläufer.\n');

    // Schritt 2 und 3: fragen — ein Ruf, ein Bild, ohne Rückfrage.
    const { bild, baum } = await frage(commit);
    expect(bild.staende).toEqual([
      { art: 'commit', name: 'Vor dem Umbau' },
      { art: 'heute', name: 'Heute' },
    ]);
    expect(bild.fehlend).toEqual([]);

    // Schritt 4: das Bild lesen. Jede betroffene Kennung trägt ihre Marke, keine andere eine.
    expect(markenImBild(baum)).toEqual({
      elemente: { 'FUNC-retoure': 'hinzugekommen', 'FUNC-versand': 'weggefallen', 'FUNC-lager': 'geaendert' },
      kanten: { 'FLOW-ruecklauf': 'hinzugekommen', 'FLOW-lieferung': 'weggefallen' },
    });
    // Die Marke ist als Wort lesbar, nicht nur als Farbe; das Unveränderte steht ohne Wort da.
    const wort = (uid: string): string[] => eigeneTexte(gruppe(baum, uid)).filter((t) => klassen(t).includes('sicht-marke')).map((t) => t.text);
    expect([wort('FUNC-retoure'), wort('FUNC-versand'), wort('FUNC-lager'), wort('FUNC-kasse')]).toEqual([['neu'], ['entfällt'], ['geändert'], []]);
    expect(mitKlasse(baum, 'sicht-kante').map((k) => k.text).sort()).toEqual(['→ Lager · io', '→ Lager · io neu', '→ Versand · io entfällt']);
    expect(mitKlasse(baum, 'sicht-kopf').map((k) => k.text)).toEqual([
      'Vor dem Umbau · Commit · fester Stand',
      'Heute · heute · folgt dem Modell',
    ]);
  }, 60_000);
});
