/**
 * TEST-sicht-vorschlag-als-stand (CR-GC-1208) — Abnahme Vorschlag ist ein zweiter Stand.
 *
 * Echtes Git-Repo in mkdtemp: ein nicht angewendeter Änderungssatz wird aus dem Graphen des Basisstands gebildet,
 * rein strukturell (kein Gate, keine Regelprüfung), ohne das Modell zu ändern; Anlegen auf einen vorhandenen Knoten
 * überschreibt ihn, Löschen eines Knotens entfernt seine Kanten mit. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, describe, expect, it } from 'vitest';
import { FREIGABE, aufraeumen, beideStaende, committeModell, grundModell, neuesRepo, ablage, umgebung } from './helpers/sicht-repo.js';

afterAll(aufraeumen);

const vorschlag = (aenderungssatz: string) => ({
  art: 'zeigen',
  definition: { freigabe: FREIGABE, basis: { art: 'heute', name: 'Heute' }, vergleich: { art: 'vorschlag', name: 'Vorschlag', aenderungssatz } },
});

describe('Sicht-Ablage: Vorschlag als zweiter Stand', () => {
  it('bildet den Stand aus Basis und Änderungssatz, ohne das Modell zu ändern', () => {
    const repo = neuesRepo();
    const modell = grundModell();
    committeModell(repo, modell);
    const u = umgebung(repo, modell);
    const vorher = JSON.stringify(u.heute());

    const satz = [
      '## Nodes',
      '### REQ',
      '+ REQ-neu|Eine neue Anforderung ohne Test. [__name:Neu]', // ohne TEST: das Gate liesse das nicht durch
      '~ REQ-a|Geaenderte Beschreibung',
      '### FUNC',
      '- FUNC-a',
      '',
      '## Edges',
      '+ TEST-a -verify-> REQ-neu',
    ].join('\n');
    const [basis, vergleich] = beideStaende(ablage(vorschlag(satz), u));

    expect(basis.graph.nodes.map((n) => n.uid).sort()).toEqual(['FUNC-a', 'REQ-a', 'TEST-a']);
    expect(vergleich).toMatchObject({ name: 'Vorschlag', art: 'vorschlag' });
    expect(vergleich.graph.nodes.map((n) => n.uid).sort()).toEqual(['REQ-a', 'REQ-neu', 'TEST-a']);
    expect(vergleich.graph.nodes.find((n) => n.uid === 'REQ-neu')).toMatchObject({ name: 'Neu', type: 'REQ' });
    expect(vergleich.graph.nodes.find((n) => n.uid === 'REQ-a')?.description).toBe('Geaenderte Beschreibung');
    // FUNC-a ist weg, seine Kante mit; die neue Kante steht da
    expect(vergleich.graph.edges.map((e) => `${e.sourceId} -${e.edgeType}-> ${e.targetId}`).sort()).toEqual(['TEST-a -verify-> REQ-a', 'TEST-a -verify-> REQ-neu']);

    expect(JSON.stringify(u.heute())).toBe(vorher); // das Modell bleibt unberührt
  });

  it('Anlegen auf einen vorhandenen Knoten überschreibt ihn, eine Kante lässt sich löschen', () => {
    const repo = neuesRepo();
    const modell = grundModell();
    committeModell(repo, modell);
    const u = umgebung(repo, modell);
    const satz = ['## Nodes', '### REQ', '+ REQ-a|Ganz neu gesetzt [__name:Andere Anforderung]', '', '## Edges', '- FUNC-a -satisfy-> REQ-a'].join('\n');
    const vergleich = beideStaende(ablage(vorschlag(satz), u))[1];
    expect(vergleich.graph.nodes.find((n) => n.uid === 'REQ-a')).toMatchObject({ name: 'Andere Anforderung', description: 'Ganz neu gesetzt', attributes: {} });
    expect(vergleich.graph.edges.map((e) => `${e.sourceId} -${e.edgeType}-> ${e.targetId}`)).toEqual(['TEST-a -verify-> REQ-a']);
  });

  it('der Basisstand kann ein Commit sein; der Vorschlag rechnet auf dessen Graphen', () => {
    const repo = neuesRepo();
    const alt = grundModell();
    const voll = committeModell(repo, alt);
    const u = umgebung(repo, { ...alt, elements: [...alt.elements.slice(0, 2)], traces: [] }); // der Host ist schon woanders
    const satz = ['## Nodes', '### REQ', '+ REQ-neu|Neu'].join('\n');
    const aufgeloest = beideStaende(
      ablage({ art: 'zeigen', definition: { freigabe: FREIGABE, basis: { art: 'commit', name: 'Alt', ref: voll }, vergleich: { art: 'vorschlag', name: 'V', aenderungssatz: satz } } }, u),
    );
    expect(aufgeloest[1].graph.nodes.map((n) => n.uid).sort()).toEqual(['FUNC-a', 'REQ-a', 'REQ-neu', 'TEST-a']);
  });
});
