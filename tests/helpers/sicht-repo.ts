/**
 * Hilfen der Sicht-Ablage-Tests: ein echtes Git-Repo in mkdtemp, ein Modell als Exportdatei je Commit und der
 * Graph des Hosts aus derselben Abbildung wie der Store. Keine Mocks.
 *
 * @author andreas@siglochconsulting
 */
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { SichtAufgeloestSchema, type Graph } from '@sigloch/graph-api-core';
import { ontologyJsonToGraph } from '../../src/kernel/harness-import.js';
import { sichtAblage } from '../../src/projections/sicht-ablage.js';
import type { SichtUmgebung } from '../../src/projections/sicht-ablage-contract.js';

export const SYSTEM = 'wegwerf';
export const MODELLDATEI = `docs/graph/${SYSTEM}.graph.json`;

export interface Modell {
  elements: Record<string, unknown>[];
  traces: Record<string, unknown>[];
}

export const element = (id: string, type: string, name: string, extra: Record<string, unknown> = {}): Record<string, unknown> => ({
  id,
  type,
  name,
  description: `${name}.`,
  ...extra,
});
export const kante = (source: string, type: string, target: string): Record<string, unknown> => ({ source, type, target });

/** Ein kleines Modell: eine Anforderung mit Test und eine Funktion, die sie erfuellt. */
export function grundModell(): Modell {
  return {
    elements: [
      element('REQ-a', 'REQ', 'Anforderung A', { kinds: ['functional'] }),
      element('TEST-a', 'TEST', 'Test A'),
      element('FUNC-a', 'FUNC', 'Funktion A'),
    ],
    traces: [kante('TEST-a', 'verify', 'REQ-a'), kante('FUNC-a', 'satisfy', 'REQ-a')],
  };
}

export const FREIGABE = { elemente: ['REQ-a'] };

const wegwerf: string[] = [];

export function git(repo: string, ...args: string[]): string {
  return execFileSync('git', ['-C', repo, ...args], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
}

export function neuesRepo(): string {
  const repo = mkdtempSync(join(tmpdir(), 'sicht-ablage-'));
  wegwerf.push(repo);
  git(repo, 'init', '-q');
  git(repo, 'config', 'user.email', 'test@example.invalid');
  git(repo, 'config', 'user.name', 'Test');
  git(repo, 'config', 'commit.gpgsign', 'false');
  return repo;
}

export function aufraeumen(): void {
  for (const r of wegwerf.splice(0)) rmSync(r, { recursive: true, force: true });
}

/** Schreibt die Modelldatei (Form des Exports) und committet sie, auch unveraendert; gibt die volle Kennung zurueck. */
export function committeModell(repo: string, modell: Modell | string, nachricht = 'stand'): string {
  const ziel = join(repo, MODELLDATEI);
  mkdirSync(dirname(ziel), { recursive: true });
  writeFileSync(ziel, typeof modell === 'string' ? modell : `${JSON.stringify(modell, null, 2)}\n`);
  git(repo, 'add', '-A');
  git(repo, 'commit', '-q', '--allow-empty', '-m', nachricht);
  return git(repo, 'rev-parse', 'HEAD').trim();
}

/** Ein Commit ohne Modelldatei. */
export function committeOhneModell(repo: string): string {
  writeFileSync(join(repo, 'README.md'), 'ohne Modell\n');
  git(repo, 'add', '-A');
  git(repo, 'commit', '-q', '-m', 'ohne Modell');
  return git(repo, 'rev-parse', 'HEAD').trim();
}

export function graphVon(modell: Modell): Graph {
  return ontologyJsonToGraph(modell);
}

/** Die beiden Staende einer aufgeloesten Sicht; wirft, wenn es nicht zwei sind. */
export function beideStaende(rueckmeldung: unknown) {
  const staende = SichtAufgeloestSchema.parse(rueckmeldung).staende;
  if (staende.length !== 2) throw new Error(`zwei Staende erwartet, es sind ${staende.length}`);
  return staende;
}

export function umgebung(repo: string, heute: Modell): SichtUmgebung {
  const graph = graphVon(heute);
  return { repoRoot: repo, systemId: SYSTEM, heute: () => graph };
}

/** Ruft die Sicht-Ablage so, wie das Werkzeug der Sicht es tut: eine Anfrage, die Umgebung darin (FLOW-sicht-ablage-anfrage). */
export function ablage(anfrage: unknown, u: SichtUmgebung) {
  return sichtAblage({ anfrage, umgebung: u });
}
