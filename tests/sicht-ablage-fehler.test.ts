/**
 * TEST-sicht-ablage-fehler (CR-GC-1208) — Jeder Grund wird gemeldet.
 *
 * Echtes Git-Repo in mkdtemp: jeder Fehlergrund der Sicht-Ablage kommt als Rückmeldung mit Grund und Meldung in
 * Worten zurück, bei unbekanntem Namen mit den vorhandenen Namen; es entsteht kein Bild, und beim Ablegen weder
 * eine Datei noch eine Änderung an einer vorhandenen. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, describe, expect, it } from 'vitest';
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { SichtAufgeloestSchema, SichtRueckmeldungSchema } from '@sigloch/graph-api-core';
import { FREIGABE, aufraeumen, committeModell, committeOhneModell, element, grundModell, kante, neuesRepo, ablage, umgebung } from './helpers/sicht-repo.js';

afterAll(aufraeumen);

const heute = { art: 'heute', name: 'Heute' };
const mit = (vergleich: unknown, basis: unknown = heute) => ({ freigabe: FREIGABE, basis, vergleich });
const fehler = (r: unknown) => {
  const rueck = SichtRueckmeldungSchema.parse(r);
  expect(rueck.art).toBe('fehler');
  expect(rueck).not.toHaveProperty('staende');
  expect(rueck).not.toHaveProperty('svg');
  return rueck as Extract<typeof rueck, { art: 'fehler' }>;
};

function aufbau() {
  const repo = neuesRepo();
  const modell = grundModell();
  const voll = committeModell(repo, modell);
  return { repo, modell, voll, u: umgebung(repo, modell) };
}

describe('Sicht-Ablage: jeder Fehlergrund kommt zurück', () => {
  it('name-unbekannt nennt die vorhandenen Namen', () => {
    const { repo, u } = aufbau();
    ablage({ art: 'ablegen', name: 'zwei', definition: mit(undefined) }, u);
    ablage({ art: 'ablegen', name: 'eins', definition: mit(undefined) }, u);
    const r = fehler(ablage({ art: 'aufrufen', name: 'drei' }, u));
    expect(r.grund).toBe('name-unbekannt');
    expect(r.abgelegte).toEqual(['eins', 'zwei']);
    expect(r.meldung).toContain('drei');
    expect(readdirSync(join(repo, 'docs/sichten')).sort()).toEqual(['eins.json', 'zwei.json']);
  });

  it('name-unbekannt ohne jedes Verzeichnis meldet eine leere Liste', () => {
    const { u } = aufbau();
    expect(fehler(ablage({ art: 'aufrufen', name: 'nichts' }, u))).toMatchObject({ grund: 'name-unbekannt', abgelegte: [] });
  });

  it('definition-ungueltig: die Datei genügt dem Vertrag nicht', () => {
    const { repo, u } = aufbau();
    mkdirSync(join(repo, 'docs/sichten'), { recursive: true });
    writeFileSync(join(repo, 'docs/sichten/kaputt.json'), '{ das ist kein json');
    writeFileSync(join(repo, 'docs/sichten/leer.json'), JSON.stringify({ freigabe: { elemente: [] }, basis: heute }));
    expect(fehler(ablage({ art: 'aufrufen', name: 'kaputt' }, u)).grund).toBe('definition-ungueltig');
    const r = fehler(ablage({ art: 'aufrufen', name: 'leer' }, u));
    expect(r.grund).toBe('definition-ungueltig');
    expect(r.meldung).toContain('docs/sichten/leer.json');
  });

  it('commit-unbekannt, beim Zeigen wie beim Ablegen (dann ohne Datei)', () => {
    const { repo, u } = aufbau();
    const definition = mit(undefined, { art: 'commit', name: 'X', ref: 'gibt-es-nicht' });
    expect(fehler(ablage({ art: 'zeigen', definition }, u)).grund).toBe('commit-unbekannt');
    expect(fehler(ablage({ art: 'ablegen', name: 'x', definition }, u)).grund).toBe('commit-unbekannt');
    expect(fehler(ablage({ art: 'zeigen', definition: mit(undefined, { art: 'commit', name: 'X', ref: '--all' }) }, u)).grund).toBe('commit-unbekannt');
    expect(() => readdirSync(join(repo, 'docs/sichten'))).toThrow();
  });

  it('commit-ohne-modell: ohne Modelldatei und mit unlesbarer Modelldatei', () => {
    const repo = neuesRepo();
    const ohne = committeOhneModell(repo);
    const u = umgebung(repo, grundModell());
    expect(fehler(ablage({ art: 'zeigen', definition: mit(undefined, { art: 'commit', name: 'O', ref: ohne }) }, u)).grund).toBe('commit-ohne-modell');
    for (const unlesbar of ['das ist kein json', '{"elements": 5}']) {
      const voll = committeModell(repo, unlesbar);
      expect(fehler(ablage({ art: 'zeigen', definition: mit(undefined, { art: 'commit', name: 'U', ref: voll }) }, u)).grund).toBe('commit-ohne-modell');
    }
  });

  it('format-e-ungueltig: ein gespeicherter Stand, der kein Format-E ist', () => {
    const { repo, u } = aufbau();
    const schlecht = ['## Nodes', '### REQ', '+ REQ-x|ok', '', '## Edges', '+ REQ-x -verify-> TEST-fehlt'].join('\n');
    for (const formatE of ['## Edges\n+ A -io-> B', '## Nodes\n### GIBTESNICHT\n+ X-1|y', '## Nodes\n### REQ\n- REQ-x', schlecht]) {
      const r = fehler(ablage({ art: 'ablegen', name: 'fe', definition: mit(undefined, { art: 'gespeichert', name: 'G', formatE }) }, u));
      expect(r.grund, formatE).toBe('format-e-ungueltig');
    }
    expect(() => readdirSync(join(repo, 'docs/sichten'))).toThrow();
  });

  it('aenderungssatz-ungueltig: jeder Fall der Anforderung', () => {
    const { repo, u } = aufbau();
    const faelle: [string, string][] = [
      ['nicht lesbar', '## Nodes\n### GIBTESNICHT\n+ X-1|y'],
      ['keine Operation', '## Nodes'],
      ['Knoten ändern, den der Basisstand nicht hat', '## Nodes\n### REQ\n~ REQ-gibt-es-nicht|neu'],
      ['Kante an ein Ende, das es danach nicht gibt', '## Edges\n+ TEST-a -verify-> REQ-gibt-es-nicht'],
      ['Kante an einen gelöschten Knoten', '## Nodes\n### REQ\n- REQ-a\n\n## Edges\n+ TEST-a -verify-> REQ-a'],
    ];
    for (const [fall, satz] of faelle) {
      const r = fehler(ablage({ art: 'ablegen', name: 'v', definition: mit({ art: 'vorschlag', name: 'V', aenderungssatz: satz }) }, u));
      expect(r.grund, fall).toBe('aenderungssatz-ungueltig');
      expect(r.meldung.length, fall).toBeGreaterThan(10);
    }
    expect(() => readdirSync(join(repo, 'docs/sichten'))).toThrow();
  });

  it('aenderungssatz-ungueltig beim Löschen nur, wenn das Gelöschte der Basis fehlt und heute steht', () => {
    const repo = neuesRepo();
    const basisModell = grundModell();
    basisModell.elements.push(element('FUNC-b', 'FUNC', 'Funktion B'));
    const basis = { art: 'commit', name: 'Alt', ref: committeModell(repo, basisModell) };
    const heuteModell = {
      elements: [...basisModell.elements, element('REQ-heute', 'REQ', 'Nur heute')],
      traces: [...basisModell.traces, kante('FUNC-b', 'satisfy', 'REQ-a'), kante('FUNC-a', 'satisfy', 'REQ-heute')],
    };
    const u = umgebung(repo, heuteModell);
    const zeige = (aenderungssatz: string) => ablage({ art: 'zeigen', definition: mit({ art: 'vorschlag', name: 'V', aenderungssatz }, basis) }, u);

    for (const [fall, satz] of [
      ['Knoten', '## Nodes\n### REQ\n- REQ-heute'],
      ['Kante zwischen Elementen der Basis', '## Edges\n- FUNC-b -satisfy-> REQ-a'],
      ['Kante an einen Knoten nur von heute', '## Edges\n- FUNC-a -satisfy-> REQ-heute'],
    ]) {
      const r = fehler(zeige(satz));
      expect(r.grund, fall).toBe('aenderungssatz-ungueltig');
      expect(r.meldung, fall).toContain('der Stand nicht hat');
    }
    // fehlt es auch heute, ist der Löschzug vollzogen, gleich aus welchem Grund
    for (const satz of ['## Nodes\n### REQ\n- REQ-gibt-es-nicht', '## Edges\n- FUNC-a -satisfy-> TEST-a']) {
      expect(SichtAufgeloestSchema.parse(zeige(satz)).staende[1], satz).toMatchObject({ vorschlag: 'uebernommen' });
    }
  });

  it('ablage-nicht-schreibbar: die vorhandene Datei bleibt, es bleibt kein Rest liegen', () => {
    const { repo, u } = aufbau();
    // unter dem Namen liegt ein Verzeichnis: das Ersetzen der Datei scheitert
    mkdirSync(join(repo, 'docs/sichten/blockiert.json'), { recursive: true });
    const r = fehler(ablage({ art: 'ablegen', name: 'blockiert', definition: mit(undefined) }, u));
    expect(r.grund).toBe('ablage-nicht-schreibbar');
    expect(readdirSync(join(repo, 'docs/sichten'))).toEqual(['blockiert.json']);
    // und ein Verzeichnis docs/sichten, das eine Datei ist
    const zwei = aufbau();
    mkdirSync(join(zwei.repo, 'docs'), { recursive: true });
    writeFileSync(join(zwei.repo, 'docs/sichten'), 'Datei statt Verzeichnis');
    expect(fehler(ablage({ art: 'ablegen', name: 'x', definition: mit(undefined) }, zwei.u)).grund).toBe('ablage-nicht-schreibbar');
    expect(readFileSync(join(zwei.repo, 'docs/sichten'), 'utf8')).toBe('Datei statt Verzeichnis');
  });
});
