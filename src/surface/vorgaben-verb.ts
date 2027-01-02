/**
 * `graphcode rahmen`, zweiter Teil (CR-GC-1274): holt die beiden Stände aus der Versionsverwaltung und fragt
 * `pruefeVorgaben`. Im Hook zählt das Vorgemerkte, sonst der Arbeitsbaum, beide gegen HEAD; die CI prüft jeden
 * Commit seit einem Stand gegen seinen ersten Vorgänger.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { basename, join, resolve } from 'node:path';
import { readRealRef } from '@sigloch/contracts/se';
import { z } from 'zod/v4';
import { toOntologyGraph } from '../kernel/conformance.js';
import { leseSnapshot } from '../kernel/harness-import.js';
import { rufeGit } from '../projections/git.js';
import { pruefeVorgaben, VorgabenBefundSchema, type VorgabenAnfrage } from '../projections/vorgaben.js';

export const VorgabenLaufAnfrageSchema = z.strictObject({
  repoRoot: z.string().min(1),
  stand: z.enum(['arbeitsbaum', 'index', 'commits']),
  /** Nur mit `commits`: der Stand vor dem Push. */
  seit: z.string().optional(),
  /** Nur mit `commits`: ein Commit, der diese Datei nicht kennt, stammt aus der Zeit vor der Prüfung. */
  abDatei: z.string().optional(),
});
export type VorgabenLauf = z.infer<typeof VorgabenLaufAnfrageSchema>;

export const VorgabenBerichtSchema = z.strictObject({
  /** Gesetzt, wenn nichts zu vergleichen war. */
  nichtVerglichen: z.string().optional(),
  befunde: z.array(z.strictObject({ ...VorgabenBefundSchema.shape, commit: z.string().optional() })),
});
export type VorgabenBericht = z.infer<typeof VorgabenBerichtSchema>;

const GRAPH_ORDNER = 'docs/graph';
const PUFFER = 64 * 1024 * 1024;

/** Ein Stand: eine Revision, das Vorgemerkte (`''`) oder der Arbeitsbaum (`undefined`). */
type Rev = string | undefined;

export function vorgabenAmRepo({ repoRoot, stand, seit, abDatei }: VorgabenLauf): VorgabenBericht {
  const git = (...argumente: string[]): string => rufeGit({ argumente, ordner: repoRoot, maxPuffer: PUFFER, fehlerausgabeErfassen: true });
  const gibt = (objekt: string): boolean => {
    try {
      git('cat-file', '-e', objekt);
      return true;
    } catch {
      return false;
    }
  };
  const liste = (ausgabe: string): string[] => ausgabe.split('\0').filter(Boolean);
  const inhalt = (rev: Rev, datei: string): string | undefined => {
    if (rev === undefined) return existsSync(join(repoRoot, datei)) ? readFileSync(join(repoRoot, datei), 'utf8') : undefined;
    return gibt(`${rev}:./${datei}`) ? git('show', `${rev}:./${datei}`) : undefined;
  };
  const graph = (rev: Rev): VorgabenAnfrage['alt'] => {
    const snapshots = (
      rev === undefined
        ? existsSync(join(repoRoot, GRAPH_ORDNER))
          ? readdirSync(join(repoRoot, GRAPH_ORDNER)).map((d) => `${GRAPH_ORDNER}/${d}`)
          : []
        : liste(rev === '' ? git('ls-files', '-z', '--', GRAPH_ORDNER) : git('ls-tree', '-z', '--name-only', rev, '--', `${GRAPH_ORDNER}/`))
    ).filter((d) => d.endsWith('.graph.json'));
    if (snapshots.length === 0) return undefined;
    const eigen = snapshots.find((d) => basename(d) === `${basename(resolve(repoRoot))}.graph.json`);
    if (eigen === undefined && snapshots.length > 1) throw new Error(`mehrere Snapshots unter ${GRAPH_ORDNER}, keiner trägt den Namen des Repos`);
    return toOntologyGraph(leseSnapshot(JSON.parse(inhalt(rev, eigen ?? snapshots[0])!)).graph);
  };
  const vergleiche = (altRev: string, neuRev: Rev, geaendert: string[], ueberzaehligeZaehlen: boolean) => {
    const alt = graph(altRev);
    const neu = graph(neuRev);
    // Dazu jede Datei, an die ein Vertrag neu gebunden ist: sie selbst muss sich nicht geändert haben.
    const umgebunden = (neu?.elements ?? []).flatMap((e) => {
      const vorher = alt?.elements.find((a) => a.id === e.id);
      if (e.type !== 'SCHEMA' || !vorher) return [];
      const [a, n] = [readRealRef(vorher.attributes), readRealRef(e.attributes)];
      return a.state === 'bound' && n.state === 'bound' && (a.value.file !== n.value.file || a.value.symbol !== n.value.symbol) ? [a.value.file, n.value.file] : [];
    });
    const dateien = Object.fromEntries(
      [...new Set([...geaendert, ...umgebunden])]
        .filter((d) => !d.startsWith(`${GRAPH_ORDNER}/`))
        .map((d) => {
          const [vorher, nachher] = [inhalt(altRev, d), inhalt(neuRev, d)];
          return [d, { ...(vorher === undefined ? {} : { alt: vorher }), ...(nachher === undefined ? {} : { neu: nachher }) }];
        }),
    );
    return pruefeVorgaben({ ...(alt ? { alt } : {}), ...(neu ? { neu } : {}), dateien, ueberzaehligeZaehlen }).befunde;
  };
  const unterschiede = (...argumente: string[]): string[] => liste(git('diff', '--name-only', '--no-renames', '--relative', '-z', ...argumente));

  if (stand === 'commits') {
    if (!seit || !abDatei) throw new Error('der Vergleich je Commit braucht --seit und --ab-datei');
    if (!gibt(`${seit}^{commit}`)) throw new Error(`Stand ${seit} fehlt in diesem Checkout (erster Push, Force-Push oder zu flach)`);
    const befunde = git('rev-list', '--reverse', '--parents', `${seit}..HEAD`)
      .split('\n')
      .filter(Boolean)
      .flatMap((zeile) => {
        const [commit, erster, ...weitere] = zeile.split(' ');
        if (!erster || (!gibt(`${commit}:${abDatei}`) && !gibt(`${erster}:${abDatei}`))) return [];
        return vergleiche(erster, commit, unterschiede(erster, commit), weitere.length === 0).map((b) => ({ ...b, commit }));
      });
    return { befunde };
  }

  try {
    git('rev-parse', '--verify', '--quiet', 'HEAD');
  } catch (err) {
    // Nur der Arbeitsbaum darf ohne Vergleich bleiben; im Hook hat git gerade selbst gerufen.
    if (stand === 'index' && !gibt('HEAD')) return { nichtVerglichen: 'noch kein Commit', befunde: [] };
    return { nichtVerglichen: `kein git-Stand zum Vergleichen (${(err as Error).message.split('\n')[0]})`, befunde: [] };
  }
  const geaendert =
    stand === 'index'
      ? unterschiede('--cached', 'HEAD')
      : [...unterschiede('HEAD'), ...liste(git('ls-files', '--others', '--exclude-standard', '-z'))];
  return { befunde: vergleiche('HEAD', stand === 'index' ? '' : undefined, geaendert, true) };
}
