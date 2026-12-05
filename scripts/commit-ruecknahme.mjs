#!/usr/bin/env node
/**
 * Ruecknahme vor dem Commit (CR-GC-1082): der Hook nimmt die Testergebnisse der TEST zurueck, deren Code der Commit aendert.
 *
 * Die Meldung einer Aenderung hing an `verify:code` (CR-GC-800); ein Commit ohne PruefLauf meldete nichts, ein TEST behielt
 * „passed“. Hier geht der gestagte Diff an `graph_test_ingest` mit der Variante `withdraw` — kein Testlauf, nur die Ruecknahme.
 *
 * ChangeSet: dieselbe Abbildung wie `verify:code` (`changeSetFor`: Datei → FUNC ueber `realRef`, sonst MOD, Testdatei → TEST).
 * Weg: der Unix-Socket des laufenden Hosts (`.graphcode/host.sock`), ein Aufruf. Es startet nie einen Host: ein zweiter
 * Prozess am Store waere der zweite Schreiber (REQ-single-kuzu-owner).
 *
 * Hat die Ruecknahme etwas geaendert, exportiert der Hook den Snapshot und staget `docs/graph` (die Sichten bleiben ignoriert auf der Platte, CR-GC-1099): sonst trueg der Commit den alten Stand.
 *
 * Exit immer 0. Ein Hook ohne Deny-Auftrag blockiert nie (FAQ hook-blockiert-nicht): Ohne Host, bei Fehler oder ohne Aenderung
 * am Modell steht die Meldung auf stderr und der Commit laeuft.
 *
 * @author andreas@siglochconsulting
 */
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { callHost, HOST_SOCK_BASENAME } from '@sigloch/graphcode-client';
import { buildContext, changeSetFor } from '../dist/projections/test-selection-audit.js';

const log = (s) => process.stderr.write(`[commit-ruecknahme] ${s}\n`);

/**
 * @param {{ repoRoot: string, files: string[] }} opts
 * @returns {Promise<string>} die Zeile fuer stderr
 */
export async function nimmZurueck({ repoRoot, files }) {
  const t0 = performance.now();
  const ms = () => `${Math.round(performance.now() - t0)} ms`;
  const changeSet = changeSetFor(files, buildContext(repoRoot));
  if (changeSet.length === 0) return `kein Knoten des Modells betroffen (${ms()}).`;
  const socketPath = join(repoRoot, '.graphcode', HOST_SOCK_BASENAME);
  if (!existsSync(socketPath)) return `kein Host fuer ${repoRoot} — Ergebnisse von ${changeSet.join(', ')} bleiben stehen.`;
  try {
    const res = await callHost(socketPath, 'graph_test_ingest', { ingest: { art: 'withdraw', changeSet }, consumerId: 'pre-commit' });
    const withdrawn = res.withdrawn.map((w) => w.testUid);
    const bericht = `${changeSet.length} Knoten gemeldet, zurueckgenommen: ${withdrawn.length > 0 ? withdrawn.join(', ') : 'keines'}`;
    if (withdrawn.length === 0) return `${bericht} (${ms()}).`;
    // Die Ruecknahme aendert den Store. Der Auto-Export des Hosts schriebe den Snapshot erst nach 250 ms, also nach diesem
    // Commit: der Commit truege den alten Snapshot, der Baum waere danach schmutzig und EXPORT_PENDING sperrte den naechsten
    // Commit. Darum exportiert der Hook jetzt selbst (derselbe Host, dasselbe graph_export) und staget das Ergebnis.
    await callHost(socketPath, 'graph_export', {});
    if (existsSync(join(repoRoot, 'docs/graph'))) execFileSync('git', ['add', '--', 'docs/graph'], { cwd: repoRoot });
    return `${bericht}; Snapshot exportiert und gestaget (${ms()}).`;
  } catch (err) {
    const code = err.code;
    if (code === 'ENOENT' || code === 'ECONNREFUSED') return `kein Host fuer ${repoRoot} (Socket tot) — Ergebnisse bleiben stehen.`;
    return `Meldung gescheitert: ${err.message} — Commit laeuft, Ergebnisse bleiben stehen.`;
  }
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  try {
    const repoRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
    const files = execFileSync('git', ['diff', '--cached', '--name-only', '--diff-filter=ACMR'], { cwd: repoRoot, encoding: 'utf8' })
      .split('\n')
      .filter(Boolean);
    log(await nimmZurueck({ repoRoot, files }));
  } catch (err) {
    log(`nicht gelaufen: ${err.message} — Commit laeuft.`);
  }
}
