/**
 * Der CI-Job `schlupf-zeilen` (CR-GC-1127, ersetzt das Nachrechnen von Hand aus CR-GC-1047).
 *
 * Schlupf = ein roter Test der vollen Suite, der außerhalb der Auswahl lag, die `verify:code` für die
 * Änderung eines CR trifft. Die volle Suite fährt CI bei jedem Push, in zwei Hälften (vitest --shard);
 * jede Hälfte lädt ihren JSON-Bericht als Artefakt `vitest-<n>` hoch. Der Job läuft am Commit des Laufs
 * (Checkout, Build, Snapshot `docs/graph/graphcode.graph.json` dieses Commits), nimmt die CR-Kennungen aus
 * den Commit-Nachrichten seit dem vorigen Lauf mit Urteil und schreibt je CR eine Zeile. Herkunft der
 * Zeile ist die ID des CI-Laufs (`ciRun`). Der Job committet nichts; `npm run messung` holt das Artefakt
 * `schlupf-zeilen` und hängt die Zeilen an `docs/messung/testauswahl.jsonl`.
 *
 * Änderung eines CR = alle Dateien der Commits bis zum Commit des Laufs, deren Nachricht die CR-ID trägt.
 * Auswahl und Zusage kommen aus denselben Funktionen wie `verify:code` (`planCodeLane`/`selectForChange`).
 * Es meldet nichts an `graph_test_ingest`; ein CI-Bericht gehört nicht zu diesem Store.
 *
 * Ein Lauf ohne Bericht (scheiterte vor dem Testschritt) ergibt je CR eine Zeile der Spur `KEINE` mit
 * `grund`. Ein Lauf mit Bericht ohne Beleg (`laufUrteil`) ergibt keine Zeile und lässt den Job scheitern.
 *
 * Aufruf (im Job): node scripts/schlupf-aus-ci.mjs --lauf <id> --ergebnis <success|failure|cancelled>
 *   --berichte <ordner> --aus <datei>
 *
 * @author andreas@siglochconsulting
 */
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildContext, planCodeLane, selectForChange } from '../dist/projections/test-selection-audit.js';
import { blackboxBindung, crIdsAusNachricht, dauerVon, laufUrteil, schlupfVon, SchlupfZeileSchema } from '../dist/projections/test-schlupf.js';
import { INCLUDED as MODEL_TESTS } from './model-test-set.mjs';
import { messeGrenzmenge } from './grenzmenge.mjs';

/** So viele Läufe liest der Job, um den Vorlauf mit Urteil zu finden. */
const LAEUFE = 30;

/** Berichte nennen absolute Pfade des CI-Rechners; alle Testdateien liegen unter `tests/` (vitest.config include). */
export const relativ = (abs) => abs.slice(abs.indexOf('/tests/') + 1);
/** Der Ordner des CI-Rechners, in dem der Lauf lag: alles vor `/tests/`. Ohne Ergebnis gibt es keine Datei zu nennen. */
const wurzelVon = (testResults) => testResults[0]?.name.split('/tests/')[0] || '/';

/**
 * Die Zeilen eines CI-Laufs, je CR eine. Rein: Berichte, Ergebnis und Änderung kommen als Argument.
 * Mit `ohneTestGrund` fuhr der Lauf keinen vollständigen Test: je CR eine Zeile der Spur `KEINE` mit diesem Grund,
 * ohne Auswahl und ohne rote Dateien. Ohne Grund und ohne beide Berichte wirft die Funktion.
 * @param {{ ciRun: number, at: string, code: string, nachricht: string, erfolg: boolean, berichte: string[],
 *   ohneTestGrund?: string, dateienJeCr: (cr: string) => string[], ctx: any, zusage: any, grenzmenge?: any, modelTests?: readonly string[] }} lauf
 * @returns {{ beleg: false, grund: string } | { beleg: true, zeilen: any[] }}
 */
export function zeilenAusLauf({ ciRun, at, code, nachricht, erfolg, berichte, ohneTestGrund, dateienJeCr, ctx, zusage, grenzmenge, modelTests = [] }) {
  const crs = crIdsAusNachricht(nachricht);
  if (crs.length === 0) return { beleg: false, grund: 'keine CR-Kennung in der Commit-Nachricht' };
  if (ohneTestGrund !== undefined) {
    return {
      beleg: true,
      zeilen: crs.map((cr) => SchlupfZeileSchema.parse({
        cr, at, code, spur: 'KEINE', ausgewaehlt: 0, ausGraph: 0, gesamt: 0, rot: [], schlupf: [], schlupfNurGraph: [],
        zusage, grund: ohneTestGrund, ...(grenzmenge ? { grenzmenge } : {}), ciRun,
      })),
    };
  }
  if (berichte.length === 0) throw new Error('Bericht fehlt: kein Bericht und kein Grund für den Lauf ohne Test');
  // Zwei Hälften, ein Bericht: die Ergebnisse je Datei zusammenlegen, jede Datei läuft in genau einer Hälfte.
  const testResults = berichte.flatMap((b) => JSON.parse(b).testResults);
  const bericht = JSON.stringify({ testResults });
  const urteil = laufUrteil({ status: erfolg ? 0 : 1, signal: null, bericht, wurzel: wurzelVon(testResults) });
  if (!urteil.beleg) return { beleg: false, grund: urteil.grund };
  const zeilen = crs.map((cr) => {
    const files = dateienJeCr(cr);
    const plan = planCodeLane({ changedFiles: files, ctx, modelTests });
    const auswahl = selectForChange(files, ctx);
    const spur = plan.lane;
    const gewaehlt = spur === 'CODE' ? plan.files : ctx.allTests;
    // Kosten der Spur: KEINE (nur Modell oder Doku geändert) fährt den Modellsatz über `verify:model`, nicht die volle
    // Suite (CR-GC-1262). Für den Schlupf bleibt KEINE ohne Aussage, sie ist kein Beleg (SchlupfZeileSchema.spur).
    const gefahren = spur === 'KEINE' ? modelTests.filter((t) => ctx.allTests.includes(t)) : gewaehlt;
    const { schlupf, schlupfNurGraph } = schlupfVon({ rot: urteil.rot, auswahl: gewaehlt, ausGraph: auswahl.graphOnly });
    return SchlupfZeileSchema.parse({
      cr,
      at,
      code,
      spur,
      ausgewaehlt: spur === 'VOLL' ? urteil.gesamt : gefahren.length,
      ausGraph: auswahl.graphOnly.length,
      gesamt: urteil.gesamt,
      rot: urteil.rot,
      schlupf,
      schlupfNurGraph,
      zusage,
      dauer: dauerVon({ bericht, auswahl: gefahren, relativ }),
      ...(grenzmenge ? { grenzmenge } : {}),
      ciRun,
    });
  });
  return { beleg: true, zeilen };
}

/**
 * Basis eines CI-Laufs: headSha des vorigen Laufs auf master, der ein Urteil hat. Ein Push trägt oft
 * mehrere CRs; ihre Kennungen stehen in den Commits basis..headSha, nicht nur im letzten. Ein abgebrochener
 * Lauf hat nichts getestet, seine Commits prüft erst der nächste.
 * @param {Array<{ headSha: string, conclusion: string }>} laeufe neueste zuerst
 * @param {number} i
 * @returns {string | undefined}
 */
export function basisVon(laeufe, i) {
  return laeufe.slice(i + 1).find((l) => l.conclusion === 'success' || l.conclusion === 'failure')?.headSha;
}

/**
 * Der Grund eines Laufs ohne Testbericht aus der Job-Liste der GitHub-API: der erste Schritt mit Ergebnis failure.
 * @param {{ jobs: Array<{ name: string, steps?: Array<{ name: string, conclusion: string | null }> }> }} jobs
 */
export function grundOhneBericht(jobs) {
  for (const job of jobs.jobs) {
    const schritt = (job.steps ?? []).find((x) => x.conclusion === 'failure');
    if (schritt) return `Lauf ohne Testbericht: Schritt „${schritt.name}" in „${job.name}" scheiterte`;
  }
  return 'Lauf ohne Testbericht: gescheiterter Schritt nicht ermittelt';
}

function arg(argv, name) {
  const i = argv.indexOf(name);
  if (i < 0 || !argv[i + 1]) {
    console.error('Usage: node scripts/schlupf-aus-ci.mjs --lauf <id> --ergebnis <success|failure|cancelled> --berichte <ordner> --aus <datei>');
    process.exit(2);
  }
  return argv[i + 1];
}

function main(argv) {
  const id = Number(arg(argv, '--lauf'));
  const ergebnis = arg(argv, '--ergebnis');
  const berichteDir = arg(argv, '--berichte');
  const aus = arg(argv, '--aus');
  const repo = process.env.GITHUB_REPOSITORY;
  if (!Number.isInteger(id) || !repo) throw new Error('--lauf muss eine Zahl sein und GITHUB_REPOSITORY gesetzt (Aufruf nur im CI-Job)');
  const repoRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  const git = (args) => execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8' });
  const gh = (args) => execFileSync('gh', args, { cwd: repoRoot, encoding: 'utf8' });
  const sag = (t) => console.error(`[schlupf-zeilen] Lauf ${id}: ${t}`);
  if (ergebnis !== 'success' && ergebnis !== 'failure') {
    writeFileSync(aus, '');
    sag(`keine Zeile, Ergebnis ${ergebnis}; die Commits prüft der nächste Lauf.`);
    return;
  }
  const laeufe = JSON.parse(gh(['run', 'list', '--repo', repo, '--branch', 'master', '--workflow', 'CI', '--limit', String(LAEUFE),
    '--json', 'databaseId,headSha,conclusion,createdAt']));
  const i = laeufe.findIndex((l) => l.databaseId === id);
  if (i < 0) throw new Error(`Lauf ${id} steht nicht unter den letzten ${LAEUFE} Läufen auf master`);
  const lauf = laeufe[i];
  const basis = basisVon(laeufe, i);
  if (!basis) throw new Error(`kein Vorlauf mit Urteil unter den ${LAEUFE} gelesenen Läufen`);
  for (const c of [basis, lauf.headSha]) git(['cat-file', '-e', `${c}^{commit}`]);
  const imBaum = new Set(git(['ls-tree', '-r', '--name-only', lauf.headSha]).split('\n').filter(Boolean));
  const dateienJeCr = (cr) => {
    const fassung = `${cr}([^0-9A-Z]|$)`;
    const treffer = git(['log', lauf.headSha, '--extended-regexp', `--grep=${fassung}`, '--name-only', '--format=']).split('\n').filter(Boolean);
    return [...new Set(treffer)].filter((f) => imBaum.has(f));
  };
  const pfade = [1, 2].map((n) => join(berichteDir, `vitest-${n}`, 'vitest-report.json'));
  const da = pfade.filter((p) => existsSync(p));
  const ctx = buildContext(repoRoot);
  const { schema } = messeGrenzmenge(repoRoot);
  const r = zeilenAusLauf({
    ciRun: id, at: lauf.createdAt, code: lauf.headSha.slice(0, 8), nachricht: git(['log', '--format=%B', `${basis}..${lauf.headSha}`]),
    erfolg: ergebnis === 'success', berichte: da.map((p) => readFileSync(p, 'utf8')),
    ohneTestGrund: da.length < 2
      ? grundOhneBericht({ jobs: JSON.parse(gh(['api', '--paginate', '--slurp', `repos/${repo}/actions/runs/${id}/jobs`])).flatMap((seite) => seite.jobs) })
      : undefined,
    dateienJeCr, ctx, zusage: blackboxBindung(ctx.graph),
    grenzmenge: { SCHEMA: { pflicht: schema.pflicht, da: schema.da } }, modelTests: MODEL_TESTS,
  });
  if (!r.beleg) {
    writeFileSync(aus, '');
    sag(`keine Zeile — ${r.grund}`);
    if (r.grund !== 'keine CR-Kennung in der Commit-Nachricht') process.exit(1);
    return;
  }
  writeFileSync(aus, r.zeilen.map((z) => JSON.stringify(z) + '\n').join(''));
  for (const z of r.zeilen) sag(`${z.cr}: Spur ${z.spur}, Auswahl ${z.ausgewaehlt}/${z.gesamt}, rot ${z.rot.length}, Schlupf ${z.schlupf.length}${z.grund ? `, ${z.grund}` : ''}.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
