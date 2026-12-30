/**
 * TEST-sicht-ablage-name (CR-GC-1208) — Abnahme Sicht über Namen wiederfindbar.
 *
 * Echtes Git-Repo in mkdtemp ohne das Verzeichnis docs/sichten: ablegen legt es an und schreibt die Definition
 * allein, gibt allein die Rückmeldung zurück, committet nicht; aufrufen liest dieselbe Definition; ein zweites
 * Ablegen ersetzt; ein gescheitertes Ablegen lässt die Datei Byte für Byte stehen. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { afterAll, describe, expect, it } from 'vitest';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { SichtDefinitionSchema, SichtRueckmeldungSchema } from '@sigloch/graph-api-core';
import { FREIGABE, aufraeumen, committeModell, git, grundModell, neuesRepo, ablage, umgebung } from './helpers/sicht-repo.js';

afterAll(aufraeumen);

const definition = { freigabe: FREIGABE, basis: { art: 'heute', name: 'Heute' } };

describe('Sicht-Ablage: Name und Datei', () => {
  it('legt ab, ersetzt, ruft auf und lässt bei einem Fehler die Datei unverändert', () => {
    const repo = neuesRepo();
    const modell = grundModell();
    committeModell(repo, modell);
    const u = umgebung(repo, modell);
    const commits = git(repo, 'rev-list', '--all', '--count');
    expect(existsSync(join(repo, 'docs/sichten'))).toBe(false);

    const erste = ablage({ art: 'ablegen', name: 'meine-sicht', definition }, u);
    expect(erste).toEqual({ art: 'abgelegt', name: 'meine-sicht', datei: 'docs/sichten/meine-sicht.json', ersetzt: false });
    expect(Object.keys(erste)).not.toContain('svg');

    const datei = join(repo, 'docs/sichten/meine-sicht.json');
    const gelesen = SichtDefinitionSchema.parse(JSON.parse(readFileSync(datei, 'utf8')));
    expect(gelesen).toEqual(SichtDefinitionSchema.parse(definition));
    expect(readdirSync(join(repo, 'docs/sichten'))).toEqual(['meine-sicht.json']);

    const bild = ablage({ art: 'aufrufen', name: 'meine-sicht' }, u);
    expect(bild).toMatchObject({ freigabe: gelesen.freigabe, staende: [{ name: 'Heute', art: 'heute' }] });

    const zweite = ablage({ art: 'ablegen', name: 'meine-sicht', definition: { ...definition, vergleich: { art: 'heute', name: 'Noch einmal' } } }, u);
    expect(zweite).toEqual({ art: 'abgelegt', name: 'meine-sicht', datei: 'docs/sichten/meine-sicht.json', ersetzt: true });
    const nachZweitem = readFileSync(datei);
    expect(JSON.parse(nachZweitem.toString('utf8')).vergleich.name).toBe('Noch einmal');

    const dritte = SichtRueckmeldungSchema.parse(
      ablage({ art: 'ablegen', name: 'meine-sicht', definition: { ...definition, basis: { art: 'commit', name: 'Alt', ref: 'gibt-es-nicht' } } }, u),
    );
    expect(dritte).toMatchObject({ art: 'fehler', grund: 'commit-unbekannt' });
    expect(readFileSync(datei).equals(nachZweitem)).toBe(true);
    expect(readdirSync(join(repo, 'docs/sichten'))).toEqual(['meine-sicht.json']);

    expect(git(repo, 'rev-list', '--all', '--count')).toBe(commits);
    expect(git(repo, 'ls-files', 'docs/sichten')).toBe('');
  });
});
