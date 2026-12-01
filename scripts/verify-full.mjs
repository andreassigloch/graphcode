#!/usr/bin/env node
/**
 * `npm run verify:full <CR-ID> [<CR-ID> …]` (CR-GC-718) — der Volllauf vor dem CR-Abschluss, gemessen.
 *
 * CR-GC-1046: mehrere CRs auf demselben Commit teilen sich EINEN Suite-Lauf; je CR entsteht eine
 * Messzeile aus Änderung und Auswahl dieses CR. Die Rückmeldung geht einmal mit der Vereinigung.
 *
 * Fährt die ganze Suite und hält fest, ob ein roter Test AUSSERHALB der Auswahl lag, die
 * `verify:code` für dieselbe Änderung getroffen hätte (Schlupf). Die Zeile landet in
 * `docs/messung/testauswahl.jsonl`; nach SCHLUPF_SCHWELLE CRs der CODE-Spur ohne Schlupf
 * entfällt der Volllauf je CR (CI und Publish fahren ihn weiter).
 *
 * Änderung eines CR = alle Dateien der Commits, deren Nachricht die CR-ID trägt, plus der
 * Arbeitsbaum. Auswahl und Zusage kommen aus denselben Funktionen wie `verify:code`
 * (`selectForChange`/`planCodeLane`) — kein zweiter Pfad. Setzt einen aktuellen Build voraus.
 *
 * Nach dem Lauf meldet er zurück (CR-GC-800): die Änderung des CR und der Bericht gehen an
 * `graph_test_ingest`. Betroffene Tests ohne frisches Ergebnis verlieren ihres. Scheitert die
 * Meldung, endet der Lauf rot — ein grüner Lauf, dessen Ergebnis nicht ankommt, ist keiner.
 *
 * Rot oder grün entscheidet `laufUrteil` aus Bericht und Exit (CR-GC-854). Endet vitest ohne
 * Bericht oder rot ohne rote Datei, ist der Lauf rot und kein Beleg: keine Messzeile.
 *
 * Usage: node scripts/verify-full.mjs <CR-ID> [<CR-ID> …]
 *
 * @author andreas@siglochconsulting
 */
import { spawnSync, execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { buildContext, changeSetFor, planCodeLane, selectForChange } from '../dist/projections/test-selection-audit.js';
import { meldeZurueck, meldungsZeile } from './aenderung-melden.mjs';
import { INCLUDED as MODEL_TESTS } from './model-test-set.mjs';
import { messeGrenzmenge } from './grenzmenge.mjs';
import { blackboxBindung, crIdsAus, dauerVon, laufUrteil, linkModusVon, leseSchlupfZeilen, schlupfFreieFolge, schlupfVon, SchlupfZeileSchema, SCHLUPF_SCHWELLE } from '../dist/projections/test-schlupf.js';

const crs = crIdsAus(process.argv.slice(2));
if (!crs) {
  console.error('Usage: node scripts/verify-full.mjs <CR-ID> [<CR-ID> …]   (z. B. CR-GC-718 CR-GC-719)');
  process.exit(2);
}
const repoRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
const git = (args) => execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8' });

const ausBaum = git(['status', '--porcelain']).split('\n').filter(Boolean).map((l) => l.slice(3).trim().split(' -> ').pop());
const ctx = buildContext(repoRoot);
const zusage = blackboxBindung(ctx.graph);
// Je CR: Änderung = Commits mit seiner Kennung plus Arbeitsbaum; Auswahl wie `verify:code`.
const jeCr = crs.map((cr) => {
  const ausCommits = git(['log', `--grep=${cr}`, '--name-only', '--format=']).split('\n').filter(Boolean);
  const files = [...new Set([...ausCommits, ...ausBaum])].filter((f) => existsSync(join(repoRoot, f)));
  return { cr, files, plan: planCodeLane(files, ctx, { modelTests: MODEL_TESTS }), auswahl: selectForChange(files, ctx) };
});
const alleDateien = [...new Set(jeCr.flatMap((c) => c.files))];
const name = crs.join(' ');

const tmp = mkdtempSync(join(tmpdir(), 'verify-full-'));
const bericht = join(tmp, 'vitest.json');
const res = spawnSync('npx', ['vitest', 'run', '--reporter=default', '--reporter=json', `--outputFile.json=${bericht}`], {
  stdio: 'inherit',
  cwd: repoRoot,
});
const berichtText = existsSync(bericht) ? readFileSync(bericht, 'utf8') : undefined;
// CR-GC-854: das Urteil kommt aus Bericht UND Exit — ohne Bericht ist der Lauf kein Beleg, nie „rot 0".
const urteil = laufUrteil(
  { status: res.status, signal: res.signal, bericht: berichtText },
  (abs) => relative(repoRoot, abs),
);
let meldung = null;
let meldungFehler = null;
try {
  meldung = await meldeZurueck({ repoRoot, changeSet: changeSetFor(alleDateien, ctx), berichtPfad: bericht });
} catch (err) {
  meldungFehler = err;
}
rmSync(tmp, { recursive: true, force: true });

if (!urteil.beleg) {
  console.error(`[verify:full] ${name}: ROT — ${urteil.grund} Keine Messzeile geschrieben.`);
  if (meldungFehler) console.error(`[verify:full] Rueckmeldung GESCHEITERT: ${meldungFehler.message}`);
  else console.error(meldungsZeile('verify:full', meldung));
  process.exit(1);
}
const { rot, gesamt } = urteil;
const linkModus = linkModusVon(repoRoot);
const gm = messeGrenzmenge(repoRoot);
const grenzmenge = Object.fromEntries(gm.r.map((x) => [x.typ, { pflicht: x.pflicht, da: x.da }]));
const code = git(['rev-parse', '--short', 'HEAD']).trim();
const ziel = join(repoRoot, 'docs/messung/testauswahl.jsonl');
mkdirSync(join(repoRoot, 'docs/messung'), { recursive: true });
for (const { cr, plan, auswahl } of jeCr) {
  const spur = plan.lane;
  const gewaehlt = spur === 'CODE' ? plan.files : ctx.allTests;
  const { schlupf, schlupfNurGraph, umgebung } = schlupfVon(rot, gewaehlt, auswahl.graphOnly, linkModus);
  // CR-GC-947: Dauer aus dem Bericht, den dieser Lauf schon schrieb; Grenzmenge aus der einen Rechnung von `messung.mjs` (~20 ms).
  const dauer = dauerVon(berichtText, gewaehlt, (abs) => relative(repoRoot, abs));
  const zeile = SchlupfZeileSchema.parse({
    cr,
    at: new Date().toISOString(),
    code,
    spur,
    ausgewaehlt: spur === 'CODE' ? plan.files.length : gesamt,
    ausGraph: auswahl.graphOnly.length,
    gesamt,
    rot,
    schlupf,
    schlupfNurGraph,
    zusage,
    linkModus,
    umgebung,
    dauer,
    grenzmenge,
  });
  appendFileSync(ziel, JSON.stringify(zeile) + '\n');
  console.error(`[verify:full] ${cr}: Spur ${spur}, Auswahl ${zeile.ausgewaehlt}/${gesamt} (Graph ${zeile.ausGraph}), rot ${rot.length}, Schlupf ${schlupf.length} (nur Graph ${schlupfNurGraph.length}).`);
  for (const f of schlupf) console.error(`[verify:full]   Schlupf: ${f}`);
  for (const f of umgebung) console.error(`[verify:full]   Umgebung (Link-Modus, kein Schlupf): ${f}`);
  console.error(`[verify:full]   Dauer Auswahl ${dauer.auswahlMs} ms / Volllauf ${dauer.vollMs} ms (Summe je Datei).`);
}

const alle = leseSchlupfZeilen(readFileSync(ziel, 'utf8'));
const folge = schlupfFreieFolge(alle);
const pct = (t) => (t.total === 0 ? '—' : `${Math.round((100 * t.gebunden) / t.total)} %`);
console.error(
  `[verify:full] Link-Modus ${linkModus ? 'ja' : 'nein'}, Grenzmenge ${gm.r.map((x) => `${x.typ} ${x.da}/${x.pflicht}`).join(', ')}.`,
);
console.error(
  `[verify:full] Zusage: Blackbox-Tests ${zusage.blackbox.gebunden}/${zusage.blackbox.total} gebunden (${pct(zusage.blackbox)}), ` +
    `Schnittstellen ${zusage.schnittstelle.gebunden}/${zusage.schnittstelle.total} (${pct(zusage.schnittstelle)}).`,
);
console.error(
  folge >= SCHLUPF_SCHWELLE
    ? `[verify:full] ${folge} CRs der CODE-Spur ohne Schlupf — der Volllauf je CR ist verzichtbar (CI + Publish bleiben).`
    : `[verify:full] Folge ohne Schlupf: ${folge}/${SCHLUPF_SCHWELLE} — bis dahin bleibt der Volllauf vor jedem CR-Abschluss.`,
);
if (meldungFehler) {
  console.error(`[verify:full] Rueckmeldung GESCHEITERT: ${meldungFehler.message}`);
  process.exit(1);
}
console.error(meldungsZeile('verify:full', meldung));
if (meldung) console.error('[verify:full]   docs/graph und docs/views tragen jetzt die Ergebnisse — mit dem CR committen.');
process.exit(rot.length === 0 ? 0 : 1);
