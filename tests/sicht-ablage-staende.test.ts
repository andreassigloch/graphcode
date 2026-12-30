/**
 * TEST-sicht-ablage-staende (CR-GC-1208) — Abnahme feste und folgende Sicht.
 *
 * Echtes Git-Repo in mkdtemp: beim Ablegen wird jeder Commit-Verweis die volle 40-stellige Kennung; mit festhalten
 * wird jeder Stand heute ein gespeicherter Stand mit dem ganzen heutigen Modell in Format-E, ohne festhalten bleibt
 * er heute und folgt dem Modell. Der Schalter steht nicht in der Datei. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, describe, expect, it } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { graphToFormatE } from '@sigloch/graph-api-core';
import { FREIGABE, aufraeumen, committeModell, element, git, grundModell, graphVon, neuesRepo, ablage, umgebung } from './helpers/sicht-repo.js';

afterAll(aufraeumen);

const abgelegt = (repo: string, name: string): { basis: Record<string, unknown>; vergleich?: Record<string, unknown> } =>
  JSON.parse(readFileSync(join(repo, `docs/sichten/${name}.json`), 'utf8'));

describe('Sicht-Ablage: feste und folgende Staende', () => {
  it('ersetzt einen Commit-Verweis durch die volle Kennung', () => {
    const repo = neuesRepo();
    const modell = grundModell();
    const voll = committeModell(repo, modell);
    const kurz = voll.slice(0, 7);
    const u = umgebung(repo, modell);

    const zweig = git(repo, 'rev-parse', '--abbrev-ref', 'HEAD').trim();
    for (const ref of [kurz, 'HEAD', zweig, voll]) {
      ablage({ art: 'ablegen', name: 'fest', definition: { freigabe: FREIGABE, basis: { art: 'commit', name: 'Damals', ref } } }, u);
      const datei = abgelegt(repo, 'fest');
      expect(datei.basis).toEqual({ art: 'commit', name: 'Damals', ref: voll });
      expect(voll).toMatch(/^[0-9a-f]{40}$/);
    }
  });

  it('ohne festhalten bleibt heute stehen und folgt dem Modell', () => {
    const repo = neuesRepo();
    const modell = grundModell();
    committeModell(repo, modell);
    ablage({ art: 'ablegen', name: 'folgt', definition: { freigabe: FREIGABE, basis: { art: 'heute', name: 'Heute' } } }, umgebung(repo, modell));
    const datei = abgelegt(repo, 'folgt');
    expect(datei.basis).toEqual({ art: 'heute', name: 'Heute' });
    expect(JSON.stringify(datei)).not.toContain('festhalten');

    const spaeter = { ...modell, elements: [...modell.elements, element('REQ-b', 'REQ', 'Anforderung B')] };
    const aufgeloest = ablage({ art: 'aufrufen', name: 'folgt' }, umgebung(repo, spaeter));
    expect(aufgeloest).toMatchObject({ staende: [{ art: 'heute', graph: { nodes: expect.arrayContaining([expect.objectContaining({ uid: 'REQ-b' })]) } }] });
  });

  it('mit festhalten wird jeder Stand heute ein gespeicherter Stand mit dem ganzen heutigen Modell', () => {
    const repo = neuesRepo();
    const modell = grundModell();
    committeModell(repo, modell);
    const u = umgebung(repo, modell);
    const definition = { freigabe: FREIGABE, basis: { art: 'heute', name: 'Eins' }, vergleich: { art: 'heute', name: 'Zwei' } };
    ablage({ art: 'ablegen', name: 'gehalten', definition, festhalten: true }, u);

    const datei = abgelegt(repo, 'gehalten');
    const formatE = graphToFormatE(graphVon(modell));
    expect(datei.basis).toEqual({ art: 'gespeichert', name: 'Eins', formatE });
    expect(datei.vergleich).toEqual({ art: 'gespeichert', name: 'Zwei', formatE });
    expect(Object.keys(datei)).toEqual(['freigabe', 'basis', 'vergleich']);

    // fest: ein später geändertes Modell ändert den Stand nicht
    const spaeter = { ...modell, elements: [...modell.elements, element('REQ-b', 'REQ', 'Anforderung B')] };
    const aufgeloest = ablage({ art: 'aufrufen', name: 'gehalten' }, umgebung(repo, spaeter));
    expect(aufgeloest).toMatchObject({ staende: [{ art: 'gespeichert' }, { art: 'gespeichert' }] });
    const uids = (aufgeloest as { staende: { graph: { nodes: { uid: string }[] } }[] }).staende[0].graph.nodes.map((n) => n.uid).sort();
    expect(uids).toEqual(['FUNC-a', 'REQ-a', 'TEST-a']);
    expect(git(repo, 'ls-files', 'docs/sichten')).toBe('');
  });

  it('festhalten lässt einen Commit-Stand als Commit stehen', () => {
    const repo = neuesRepo();
    const modell = grundModell();
    const voll = committeModell(repo, modell);
    const definition = { freigabe: FREIGABE, basis: { art: 'commit', name: 'Damals', ref: voll.slice(0, 10) }, vergleich: { art: 'heute', name: 'Heute' } };
    ablage({ art: 'ablegen', name: 'gemischt', definition, festhalten: true }, umgebung(repo, modell));
    const datei = abgelegt(repo, 'gemischt');
    expect(datei.basis).toEqual({ art: 'commit', name: 'Damals', ref: voll });
    expect(datei.vergleich).toMatchObject({ art: 'gespeichert', name: 'Heute' });
  });
});
