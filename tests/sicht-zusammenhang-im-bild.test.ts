/**
 * TEST-zusammenhang-im-bild — Probe-Fragen zum Aufbau gegen eine eingefrorene Kopie eines echten Modells (CR-GC-1213).
 *
 * Je Frage entsteht über `graph_sicht` eines Wegwerf-Hosts ein Bild: jede Kennung darin steht im Modell, jede Zahl an
 * einer zusammengefassten Kante gleicht der Zählung im Modell. Gezählt wird hier aus der Datei der Kopie, nicht aus
 * der Rechnung des Graph-Kerns. Die Fragen sind den Chat-Protokollen nachformuliert, nicht zitiert. Braucht einen Build.
 *
 * @author andreas@siglochconsulting
 */
import { readFileSync } from 'node:fs';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { SichtBildSchema } from '@sigloch/graph-api-core';
import { alle, eigeneTexte, klassen, lies, mitKlasse } from './helpers/sicht-befund.js';
import { starteSichtHost, type SichtHost } from './helpers/sicht-host.js';
import { MODELL_KOPIE, ladeModellKopie } from './helpers/modell-kopie.js';

const kopie = ladeModellKopie<{
  elements: { id: string; type: string; name: string }[];
  traces: { source: string; type: string; target: string }[];
}>();
const elementVon = new Map(kopie.elements.map((e) => [e.id, e]));

interface Probe {
  frage: string;
  elemente: string[];
  /** Freigegebene Elemente, die eingeklappt stehen für alles, was ihnen zugeordnet ist (`allocate`). */
  zusammengeklappt?: string[];
  kantenarten?: string[];
}

const module = kopie.elements.filter((e) => e.type === 'MOD').map((e) => e.id);

const PROBEN: Probe[] = [
  {
    frage: 'Wer ruft graph_suggest auf, und was geht zwischen ihm und seinen Nachbarn hin und her?',
    elemente: ['FUNC-graph-suggest', 'FUNC-agent-loop', 'FUNC-bind-tools', 'FUNC-mutate', 'FUNC-graph-mutate-tool'],
  },
  {
    frage: 'Wer schreibt den Stempel des Snapshots, und wer liest ihn?',
    elemente: ['FUNC-write-snapshot-stamp', 'FUNC-graph-export-snapshot', 'FUNC-seed-from-json', 'FUNC-graph-store'],
  },
  { frage: 'Wie hängen die Module zusammen?', elemente: module, zusammengeklappt: module, kantenarten: ['io'] },
];

/** Die Linien, die das Modell zur Freigabe hergibt: je Quelle, Ziel und Art die Kennungen, aus den Kanten der Datei. */
function zaehleImModell(probe: Probe): { von: string; text: string; kennungen: string[] }[] {
  const frei = new Set(probe.elemente);
  const zu = new Set(probe.zusammengeklappt ?? []);
  const bild = new Map<string, string>([...frei].map((u) => [u, u]));
  for (const t of kopie.traces) if (t.type === 'allocate' && zu.has(t.target)) bild.set(t.source, t.target);

  const linien = new Map<string, { von: string; nach: string; art: string; kennungen: Set<string> }>();
  const ziehe = (quelle: string, ziel: string, art: string, kennung: string) => {
    const von = bild.get(quelle);
    const nach = bild.get(ziel);
    if (!von || !nach || von === nach || (probe.kantenarten && !probe.kantenarten.includes(art))) return;
    const linie = linien.get(`${von}|${nach}|${art}`) ?? { von, nach, art, kennungen: new Set<string>() };
    linie.kennungen.add(kennung);
    linien.set(`${von}|${nach}|${art}`, linie);
  };
  const verdeckterFluss = (u: string) => elementVon.get(u)?.type === 'FLOW' && !frei.has(u);
  for (const t of kopie.traces) {
    if (t.type === 'allocate' && probe.zusammengeklappt) continue;
    if (t.type === 'io' && verdeckterFluss(t.target)) {
      for (const weg of kopie.traces) {
        if (weg.type === 'io' && weg.source === t.target) ziehe(t.source, weg.target, 'io', t.target);
      }
    } else if (!verdeckterFluss(t.source) && !verdeckterFluss(t.target)) {
      ziehe(t.source, t.target, t.type, `${t.source} -${t.type}-> ${t.target}`);
    }
  }
  return [...linien.values()].map((l) => ({
    von: l.von,
    text: `→ ${elementVon.get(l.nach)!.name} · ${l.art}${l.kennungen.size >= 2 ? ` ×${l.kennungen.size}` : ''}`,
    kennungen: [...l.kennungen].sort(),
  }));
}

const geordnet = <T>(liste: T[]): T[] => [...liste].sort((a, b) => JSON.stringify(a).localeCompare(JSON.stringify(b)));

describe('TEST-zusammenhang-im-bild', () => {
  let host: SichtHost;

  beforeAll(async () => {
    host = await starteSichtHost(readFileSync(MODELL_KOPIE, 'utf8'));
  }, 120_000);

  afterAll(async () => {
    await host?.schliessen();
  });

  const zeige = async (probe: Probe) => {
    const antwort = await host.ruf('graph_sicht', {
      anfrage: {
        art: 'zeigen',
        definition: {
          freigabe: {
            elemente: probe.elemente,
            ...(probe.zusammengeklappt ? { zusammengeklappt: probe.zusammengeklappt, verschachtelung: [{ art: 'allocate', eltern: 'ziel' }] } : {}),
            ...(probe.kantenarten ? { kantenarten: probe.kantenarten } : {}),
          },
          basis: { art: 'heute', name: 'Heute' },
        },
      },
    });
    const bild = SichtBildSchema.parse(antwort);
    expect(bild.fehlend, probe.frage).toEqual([]);
    const baum = lies(bild.svg);
    const gruppen = alle(baum).filter((k) => k.name === 'g' && k.attrs['data-kennung'] !== undefined);
    const linien = gruppen.flatMap((g) =>
      eigeneTexte(g)
        .filter((t) => klassen(t).includes('sicht-kante'))
        .map((t) => ({ von: g.attrs['data-kennung']!, text: t.text, kennungen: (JSON.parse(t.attrs['data-kennungen']!) as string[]).sort() })),
    );
    expect(linien, 'jede Linie des Bilds hängt an einem Element').toHaveLength(mitKlasse(baum, 'sicht-kante').length);
    return { gruppen, linien };
  };

  it.each(PROBEN)('$frage', async (probe) => {
    const { gruppen, linien } = await zeige(probe);

    // Jedes Element steht im Modell, unter seinem Namen.
    expect(gruppen.map((g) => g.attrs['data-kennung']).sort()).toEqual([...probe.elemente].sort());
    for (const g of gruppen) {
      expect(mitKlasse(g, 'sicht-name')[0]!.text).toBe(elementVon.get(g.attrs['data-kennung']!)?.name);
    }

    // Jede Kante steht im Modell.
    const imModell = new Set([...kopie.traces.map((t) => `${t.source} -${t.type}-> ${t.target}`), ...elementVon.keys()]);
    const fremd = linien.flatMap((l) => l.kennungen).filter((k) => !imModell.has(k));
    expect(fremd).toEqual([]);

    // Jede Linie samt Zahl gleicht der Zählung im Modell, und keine fehlt.
    const erwartet = zaehleImModell(probe);
    expect(erwartet.length, 'die Frage hat im Modell eine Antwort').toBeGreaterThan(0);
    expect(geordnet(linien)).toEqual(geordnet(erwartet));
  }, 60_000);

  it('Positivkontrolle: die Modul-Frage fasst Kanten zu Zahlen zusammen', async () => {
    const { linien } = await zeige(PROBEN[2]!);
    expect(linien.filter((l) => / ×\d+$/.test(l.text)).length).toBeGreaterThan(5);
  }, 60_000);
});
