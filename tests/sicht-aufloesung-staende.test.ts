/**
 * TEST-sicht-aufloesung-staende (CR-GC-1208) — Stände werden zu Graphen.
 *
 * Echtes Git-Repo in mkdtemp mit zwei Ständen der Modelldatei: heute kommt aus dem Graphen des Hosts, ein Commit
 * aus der Modelldatei dieses Commits in der Form des Exports, ein gespeicherter Stand aus seinem Format-E gegen
 * einen leeren Bestand. Was im Host gilt und nicht committet ist, erscheint gegen einen Commit als Unterschied.
 * Dazu der echte Export dieses Repos als Commit-Stand. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { graphToFormatE, SichtAufgeloestSchema, type Graph } from '@sigloch/graph-api-core';
import { FREIGABE, SYSTEM, aufraeumen, beideStaende, committeModell, element, grundModell, graphVon, kante, neuesRepo, ablage, umgebung } from './helpers/sicht-repo.js';

afterAll(aufraeumen);

const uids = (g: Graph): string[] => g.nodes.map((n) => n.uid).sort();
const kennungen = (g: Graph): string[] => g.edges.map((e) => `${e.sourceId} -${e.edgeType}-> ${e.targetId}`).sort();
const staende = (r: unknown) => SichtAufgeloestSchema.parse(r).staende;

describe('Sicht-Ablage: Auflösung der Stände', () => {
  it('heute, Commit und gespeicherter Stand werden zu Graphen; der Unterschied zum Commit erscheint', () => {
    const repo = neuesRepo();
    const alt = grundModell();
    const voll = committeModell(repo, alt, 'alt');
    const neu = {
      elements: [...alt.elements, element('REQ-b', 'REQ', 'Anforderung B')],
      traces: [...alt.traces, kante('FUNC-a', 'satisfy', 'REQ-b')],
    };
    committeModell(repo, neu, 'neu');
    const heute = {
      elements: [...neu.elements, element('REQ-c', 'REQ', 'Nur im Host')],
      traces: neu.traces,
    };
    const u = umgebung(repo, heute);

    const rueck = ablage(
      {
        art: 'zeigen',
        definition: {
          freigabe: FREIGABE,
          basis: { art: 'commit', name: 'Alt', ref: voll },
          vergleich: { art: 'heute', name: 'Heute' },
        },
      },
      u,
    );
    const [basis, vergleich] = beideStaende(rueck);
    expect(basis.name).toBe('Alt');
    expect(uids(basis.graph)).toEqual(['FUNC-a', 'REQ-a', 'TEST-a']);
    expect(kennungen(basis.graph)).toEqual(['FUNC-a -satisfy-> REQ-a', 'TEST-a -verify-> REQ-a']);
    expect(uids(vergleich.graph)).toEqual(['FUNC-a', 'REQ-a', 'REQ-b', 'REQ-c', 'TEST-a']);

    // gegen den Commit HEAD (neu): der Host-Stand ist schon weiter
    const gegenHead = beideStaende(
      ablage({ art: 'zeigen', definition: { freigabe: FREIGABE, basis: { art: 'commit', name: 'Neu', ref: 'HEAD' }, vergleich: { art: 'heute', name: 'Heute' } } }, u),
    );
    expect(uids(gegenHead[0].graph)).toEqual(['FUNC-a', 'REQ-a', 'REQ-b', 'TEST-a']);
    expect(uids(gegenHead[1].graph)).toContain('REQ-c');

    // gespeichert: gelesen gegen einen leeren Bestand, unabhaengig vom Host
    const formatE = graphToFormatE(graphVon(alt));
    const fest = staende(ablage({ art: 'zeigen', definition: { freigabe: FREIGABE, basis: { art: 'gespeichert', name: 'Fest', formatE } } }, u));
    expect(fest).toHaveLength(1);
    expect(uids(fest[0].graph)).toEqual(['FUNC-a', 'REQ-a', 'TEST-a']);
    expect(kennungen(fest[0].graph)).toEqual(['FUNC-a -satisfy-> REQ-a', 'TEST-a -verify-> REQ-a']);
    expect(fest[0].graph.nodes.find((n) => n.uid === 'REQ-a')).toMatchObject({ name: 'Anforderung A', type: 'REQ' });
  });

  it('liest den echten Export dieses Repos als Commit-Stand', () => {
    const repo = neuesRepo();
    const echt = readFileSync(new URL('../docs/graph/graphcode.graph.json', import.meta.url), 'utf8');
    const roh = JSON.parse(echt) as { elements: { id: string }[]; traces: unknown[] };
    committeModell(repo, echt);
    const [basis] = staende(
      ablage({ art: 'zeigen', definition: { freigabe: { elemente: ['FUNC-sicht-ablage'] }, basis: { art: 'commit', name: 'Echt', ref: 'HEAD' } } }, { repoRoot: repo, systemId: SYSTEM, heute: () => ({ nodes: [], edges: [] }) }),
    );
    expect(basis.graph.nodes).toHaveLength(roh.elements.length);
    expect(basis.graph.edges).toHaveLength(roh.traces.length);
    expect(basis.graph.nodes.find((n) => n.uid === 'FUNC-sicht-ablage')).toMatchObject({ type: 'FUNC', name: 'Sicht-Ablage' });
  });
});
