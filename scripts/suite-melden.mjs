/**
 * Die volle Suite meldet zurück (CR-GC-1121): `npm run test:melden`.
 *
 * Fährt `vitest run` ohne Dateiauswahl mit JSON-Bericht und gibt den Bericht über `meldeZurueck`
 * an `graph_test_ingest` (art `report`). Der Bericht (3,2 MB) reist nie als Parameter durch einen
 * Agenten, und es gibt keinen zweiten Schreibweg: derselbe MCP-stdio-Aufruf wie in `verify:code`.
 * Die Berichtsdatei liegt in einem Temp-Verzeichnis, nicht unter `tests/`, und wird danach gelöscht.
 *
 * @author andreas@siglochconsulting
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { laufUrteil } from '../dist/projections/test-schlupf.js';
import { meldeZurueck } from './aenderung-melden.mjs';

/**
 * @param {{ repoRoot: string, cli?: string }} opts
 * @returns {Promise<{ urteil: { beleg: true, rot: string[], gesamt: number } | { beleg: false, grund: string }, meldung: Awaited<ReturnType<typeof meldeZurueck>> }>}
 */
export async function meldeVolleSuite({ repoRoot, cli }) {
  const tmp = mkdtempSync(join(tmpdir(), 'suite-melden-'));
  try {
    const bericht = join(tmp, 'vitest.json');
    const lauf = spawnSync('npx', ['vitest', 'run', '--reporter=default', '--reporter=json', `--outputFile.json=${bericht}`], {
      stdio: 'inherit',
      cwd: repoRoot,
    });
    const urteil = laufUrteil(
      { status: lauf.status, signal: lauf.signal, bericht: existsSync(bericht) ? readFileSync(bericht, 'utf8') : undefined },
      (abs) => relative(repoRoot, abs),
    );
    // Ohne Änderung: die volle Suite nimmt nichts zurück, sie bringt nur frische Ergebnisse.
    const meldung = await meldeZurueck({ repoRoot, changeSet: [], berichtPfad: bericht, ...(cli ? { cli } : {}) });
    return { urteil, meldung };
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

/** Eine Zeile: angewandt, ungebunden, Ausgang der Suite. */
export function suiteZeile({ urteil, meldung }) {
  const angewandt = meldung === null ? 0 : meldung.applied;
  const ungebunden = meldung === null ? 0 : meldung.unresolved.length;
  const ausgang = !urteil.beleg
    ? `Suite ROT: ${urteil.grund}`
    : urteil.rot.length === 0
      ? `Suite gruen: ${urteil.gesamt} Datei(en).`
      : `Suite ROT: ${urteil.rot.length} von ${urteil.gesamt} Datei(en) rot.`;
  return `[test:melden] angewandt ${angewandt}, ungebunden ${ungebunden}, ${ausgang}`;
}

if (import.meta.url === pathToFileURL(process.argv[1]).href) {
  const res = await meldeVolleSuite({ repoRoot: process.cwd() });
  console.error(suiteZeile(res));
  if (res.urteil.beleg) for (const datei of res.urteil.rot) console.error(`[test:melden] rot: ${datei}`);
  process.exit(res.urteil.beleg && res.urteil.rot.length === 0 ? 0 : 1);
}
