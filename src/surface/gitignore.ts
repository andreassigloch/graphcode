/**
 * gitignore.ts — die Ignorier-Zeile für die erzeugten Sichten (CR-GC-1098, aus scaffold.ts).
 *
 * `docs/views/` ist Ausgabe von `graph_export`: jeder Export und jede Mutation schreibt es neu.
 * In git steht nur das Modell `docs/graph/<name>.graph.json`. Parallele Arbeitsordner kollidierten
 * sonst bei den Sichten (eine neue Anforderung ändert 334 bis 638 Zeilen in `srs.md`).
 *
 * @author andreas@siglochconsulting
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import type { InstallResult } from './scaffold.js';

export const GITIGNORE_FILE = '.gitignore';
/** Die Zeile, die `init` und `update` sicherstellen. */
export const VIEWS_IGNORE_LINE = 'docs/views/';
/** Alle Schreibweisen, die den ganzen Ordner ignorieren. */
const GLEICHWERTIG = new Set(['docs/views', 'docs/views/', 'docs/views/*', '/docs/views', '/docs/views/', '/docs/views/*']);

/** Legt `.gitignore` an oder hängt `docs/views/` an. Idempotent; sonst bleibt die Datei unverändert. */
export function gitignoreSichern(repoRoot: string, res: InstallResult): void {
  const abs = join(repoRoot, GITIGNORE_FILE);
  const vorhanden = existsSync(abs);
  const text = vorhanden ? readFileSync(abs, 'utf8') : '';
  if (text.split('\n').some((z) => GLEICHWERTIG.has(z.trim()))) {
    res.preserved.push(GITIGNORE_FILE);
    return;
  }
  const trenner = text === '' || text.endsWith('\n') ? '' : '\n';
  writeFileSync(abs, `${text}${trenner}${VIEWS_IGNORE_LINE}\n`, 'utf8');
  (vorhanden ? res.updated : res.created).push(GITIGNORE_FILE);
}
