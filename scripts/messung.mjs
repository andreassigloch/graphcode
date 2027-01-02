#!/usr/bin/env node
/**
 * messung.mjs — `npm run messung`: der Messstand je Release (CR-GC-679, CR-GC-948).
 *
 * Je Zeile (S1-Test oder Groesse aus `docs/messung/kennzahlen.md`) Wert, Vorwert, seit wann unveraendert,
 * Urteil, Datum, Stempel; dazu die Tabelle „ein Stand je Woche" aus dem Verlauf. Geschrieben werden
 * `docs/messung/stand.md` und daneben `stand.json`, aus der der naechste Lauf den Vorwert liest.
 * Den Takt gibt `npm version` vor: das Skript `version` in `package.json` ruft diesen Lauf (`aise release prepare`).
 *
 * Urteile: bestanden · nicht bestanden · ohne Schwelle (die Groesse nennt bewusst keine).
 * Jede Zeile ist erhoben, sonst bricht der Lauf ab: ein Adapter, der wirft, oder eine Quelle ohne Wert
 * lassen keine Zeile mit verschlucktem Fehler zurueck.
 *
 * Zuerst sammelt der Lauf die Zeilen je CR ein (CR-GC-1127): jeder CI-Lauf auf master, dessen ID noch nicht in
 * `docs/messung/testauswahl.jsonl` steht, hat das Artefakt `schlupf-zeilen`; der Lauf hängt es an. Ohne `gh`
 * oder ohne Netz bricht er ab (kein stiller Erfolg); ein Lauf ohne Artefakt steht mit Grund in der Meldung.
 *
 * Aufruf: npm run messung   (braucht ein gebautes dist und `gh`; kein Modell, ~1 min)
 * @author andreas@siglochconsulting
 */
import { readFileSync, writeFileSync, appendFileSync, mkdirSync, existsSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { spawnSync, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { pruefeTestauswahl } from '../dist/projections/test-selection-audit.js';
import { leseSchlupfZeilen, schlupfFreieFolge } from '../dist/projections/test-schlupf.js';
import {
  parseStand, mitVorwert, alsStand, wochenTabelle, renderStand as renderStandDatei,
  wertSteuer, wertTests, wertKetten, wertSchlupf, wertZusage, wertDauer, wertTestauswahl, zeileLoeschung, leseDefinitionen, mitDefinition,
} from './messung-stand.mjs';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
export const STAND = join(REPO, 'docs', 'messung', 'stand.md');
export const STAND_JSON = join(REPO, 'docs', 'messung', 'stand.json');

/** Die S1-Test-IDs aus `docs/messung/testdefinitionen.md` §4 — `tests/messung.test.ts` haelt die Liste gleich. */
export const S1 = ['T-V2', 'T-V4', 'T-M3', 'T-M4', 'T-E1', 'T-E2', 'T-E8', 'T-H2'];

/**
 * Zeilen im Messstand, die `docs/messung/testdefinitionen.md` §4 (noch) nicht in der S1-Zeile fuehrt: T-O1 (CR-GC-767), T-O5 (CR-GC-1129) und
 * die Groessen aus `kennzahlen.md`, die kein S1-Test sind (CR-GC-948).
 */
export const WEITERE = ['T-O1', 'T-O5', 'G3', 'G4', 'G5', 'G6', 'G7', 'G9', 'G13'];

/** Reihenfolge im Messstand = Reihenfolge der Groessen in `kennzahlen.md`. */
export const ZEILEN = ['T-M3', 'G3', 'G4', 'G5', 'G6', 'G7', 'T-V4', 'G9', 'T-E8', 'T-E1', 'T-V2', 'T-M4', 'T-E2', 'T-H2', 'T-O1', 'T-O5', 'G13'];

/** Nummer der Groesse in `kennzahlen.md` je Zeile; „—" = ein Test ohne Groesse. */
const NR = { 'T-M3': '1, 2', G3: '3', G4: '4', G5: '5', G6: '6', G7: '7', 'T-V4': '8', G9: '9', 'T-E8': '10', 'T-E1': '12', G13: '13' };

// ---------------------------------------------------------------------------
// Reine Teile (getestet)
// ---------------------------------------------------------------------------

/** T-H2: Regel-IDs der Matrix gegen den Katalog — beide Richtungen. */
export function regelMatrixAktuell(matrixMd, katalogIds) {
  const inMatrix = new Set([...matrixMd.matchAll(/^\| ([A-Z]+-[A-Z]?\d+[A-Z]?) \|/gm)].map((m) => m[1]));
  const katalog = new Set(katalogIds);
  return {
    fehlt: [...katalog].filter((id) => !inMatrix.has(id)).sort(),
    unbekannt: [...inMatrix].filter((id) => !katalog.has(id)).sort(),
  };
}

export function urteilT_H2({ fehlt, unbekannt }) {
  const ok = fehlt.length === 0 && unbekannt.length === 0;
  return {
    wert: ok ? 'Matrix = Katalog' : [fehlt.length && `fehlt ${fehlt.join(', ')}`, unbekannt.length && `unbekannt ${unbekannt.join(', ')}`].filter(Boolean).join('; '),
    urteil: ok ? 'bestanden' : 'nicht bestanden',
  };
}

/** T-E8: Median und Groesse aus der Konsolenzeile EINES Messpunkts des Perf-Spikes (Label, z. B.
 *  `fixed`); ohne Zeile kein Wert. Der Spike druckt mehrere Punkte — die erste Fundstelle zu nehmen
 *  hiesse, die Reihenfolge der Tests zu messen. */
export function medianAusLog(text, label) {
  const m = text.match(new RegExp(`\\[SPIKE ${label}, (\\d+) nodes\\] median total=([\\d.]+)ms`));
  return m ? { knoten: Number(m[1]), ms: Number(m[2]) } : null;
}

/**
 * T-O1 (CR-GC-767): Referenzkette reproduziert UND >= 90 % der Ketten bewertbar. Die Zahlen kommen
 * aus `chainMetrics` (contracts); hier steht nur das Urteil ueber sie. `nullKennzahlen` nennt, was
 * die Funktion in dieser Stufe nicht rechnet — sonst laese sich „reproduziert" wie „alle acht".
 */
export function urteilT_O1({ posOk, negOk, chains, measurable, graphen, nullKennzahlen }) {
  const referenz = posOk && negOk;
  const quote = chains > 0 ? measurable / chains : null;
  return {
    wert: [
      `Referenzkette ${referenz ? 'reproduziert' : 'NICHT reproduziert'}`,
      quote === null ? 'keine Kette im Korpus' : `${measurable} von ${chains} Ketten bewertbar (${Math.round(quote * 100)} %, ${graphen} Graphen)`,
      nullKennzahlen.length ? `nicht gerechnet: ${nullKennzahlen.join(', ')}` : null,
    ].filter(Boolean).join('; '),
    urteil: referenz && quote !== null && quote >= 0.9 ? 'bestanden' : 'nicht bestanden',
  };
}

/** Haltende Befunde einer Marke, gezaehlt je Regel: „R-19 x20, R-26 x2". */
function halterText(holding) {
  const zahl = new Map();
  for (const h of holding) zahl.set(h.ruleId, (zahl.get(h.ruleId) ?? 0) + 1);
  return [...zahl].map(([id, n]) => `${id} x${n}`).join(', ');
}

/**
 * T-V4 (CR-GC-1264): die vier Bedingungen aus docs/messung/testdefinitionen.md, und nur sie. Andere
 * RC-Befunde (RC-04) stehen ueber `why` im Wert, entscheiden aber nicht. Verglichen wird die Zahl der
 * gebundenen Funktionen, nicht der gerundete Prozentwert; eine leere Pflichtmenge besteht nicht, sie
 * heisst: kein Modell gelesen. `marken` braucht die Halter, also `graph_readiness({detail: true})`.
 */
export function urteilT_V4({ marken, verdict: v, schema, feste }) {
  const bau = marken.find((m) => m.id === 'Bau');
  if (!bau) throw new Error('messung T-V4: graph_readiness nennt keine Marke Bau');
  const rc13 = v.rcViolations['RC-13'] ?? 0;
  const { bound, leafFuncs } = v.binding;
  const ok = bau.reached && v.verdict !== 'nicht pruefbar' && rc13 === 0
    && leafFuncs > 0 && bound === leafFuncs
    && schema.pflicht > 0 && schema.da === schema.pflicht;
  return {
    wert: [
      bau.reached ? 'Marke Bau erreicht' : `Marke Bau offen (${halterText(bau.holding)})`,
      `Bindung ${bound}/${leafFuncs}`,
      rc13 === 0 ? 'RC-13 ohne Befund' : `RC-13 x${rc13}`,
      `Grenzmenge SCHEMA ${schema.da}/${schema.pflicht}`,
      `Urteil ${v.verdict}${v.why ? ` (${v.why})` : ''}`,
      `${feste} feste Werte nicht gezählt`,
    ].join('; '),
    urteil: ok ? 'bestanden' : 'nicht bestanden',
  };
}

/** T-V2: seit CR-GC-1175 eine Messung ohne Ziel (Autor, 24.12.2026); gezaehlt wird ab 5 SCHEMA. */
export function zeileT_V2({ bwUeber, wb }) {
  return { kriterium: 'BW-02 ab 5 SCHEMA am Rand (keine Schwelle)', wert: `BW-02 ${bwUeber[5]} bei ${wb} Whiteboxes`, urteil: 'ohne Schwelle' };
}

/** Die Stufen, in denen die Befunde des Plans stehen — sie wachsen mit der Arbeit am Modell und zaehlen nicht ins Urteil. */
const PLAN = 'Plan';

/**
 * T-M3 (CR-GC-946): Fehler bleiben 0; eine erreichte Marke faellt nicht zurueck. Die Befunde je Stufe
 * ohne Plan stehen als Wert da — „abgenommen" laesst sich nicht messen, deshalb urteilt die Zeile nur
 * ueber Fehler und Marken. `staende` ist der Verlauf von `graph_readiness({verlauf})`, alt nach neu.
 */
export function urteilT_M3(staende) {
  if (staende.length === 0) return { wert: 'keine committeten Staende', urteil: 'nicht bestanden' };
  const maxFehler = Math.max(...staende.map((s) => s.errors));
  const zurueck = [];
  staende.forEach((s, i) => {
    const vor = i > 0 ? staende[i - 1] : null;
    for (const m of s.marks) if (vor && vor.marks.find((x) => x.id === m.id)?.reached && !m.reached) zurueck.push(`${m.id} bei ${s.short}`);
  });
  const erste = staende[0];
  const letzte = staende.at(-1);
  const marken = (s) => s.marks.filter((m) => m.reached).map((m) => m.id).join(' ') || 'keine';
  const jeStufe = (s) => s.stages.filter((x) => x.name !== PLAN);
  const ohnePlan = (s) => jeStufe(s).reduce((n, x) => n + x.findings, 0);
  const verlauf = letzte.stages
    .filter((x) => x.name !== PLAN)
    .map((x) => `${x.name} ${erste.stages.find((y) => y.name === x.name)?.findings ?? 0}→${x.findings}`)
    .filter((t) => !/ 0→0$/.test(t))
    .join(', ');
  const plan = (s) => s.stages.find((x) => x.name === PLAN)?.findings ?? 0;
  return {
    wert: [
      `${staende.length} Stände ${erste.short}..${letzte.short}`,
      `Fehler höchstens ${maxFehler}`,
      `Marken ${marken(erste)} → ${marken(letzte)}${zurueck.length ? `; zurückgefallen: ${zurueck.join(', ')}` : ''}`,
      `Befunde ohne Plan ${ohnePlan(erste)} → ${ohnePlan(letzte)} (${verlauf}); Plan ${plan(erste)} → ${plan(letzte)}`,
    ].join('; '),
    urteil: maxFehler === 0 && zurueck.length === 0 ? 'bestanden' : 'nicht bestanden',
  };
}

/**
 * CR-GC-1127: hängt die Zeilen der noch nicht erfassten CI-Läufe an `testauswahl.jsonl`. Rein: keine Netzzugriffe,
 * die Artefakte kommen als Argument. `text: null` = der Lauf hat kein Artefakt (mit `grund`). Ein Artefakt mit
 * kaputter Zeile oder fremder Lauf-ID wirft, bevor die Datei geändert wird.
 * @param {string} ziel Pfad der JSONL-Datei
 * @param {Array<{ ciRun: number, text: string | null, grund?: string }>} artefakte
 * @returns {{ neu: number[], zeilen: number, uebersprungen: Array<{ ciRun: number, grund: string }> }}
 */
export function haengeAn(ziel, artefakte) {
  const bestehend = readFileSync(ziel, 'utf8');
  const bekannt = new Set(leseSchlupfZeilen(bestehend).flatMap((z) => (z.ciRun === undefined ? [] : [z.ciRun])));
  const neu = [];
  const uebersprungen = [];
  let anhang = '';
  let zeilen = 0;
  for (const a of [...artefakte].sort((x, y) => x.ciRun - y.ciRun)) {
    if (bekannt.has(a.ciRun)) continue;
    if (a.text === null) { uebersprungen.push({ ciRun: a.ciRun, grund: a.grund ?? 'kein Artefakt' }); continue; }
    const rows = leseSchlupfZeilen(a.text);
    const fremd = rows.find((z) => z.ciRun !== a.ciRun);
    if (fremd) throw new Error(`Artefakt von Lauf ${a.ciRun} enthält eine Zeile mit ciRun ${fremd.ciRun} (${fremd.cr})`);
    if (rows.length === 0) { uebersprungen.push({ ciRun: a.ciRun, grund: 'Artefakt ohne Zeile (keine CR-Kennung oder Lauf abgebrochen)' }); continue; }
    anhang += rows.map((z) => JSON.stringify(z) + '\n').join('');
    zeilen += rows.length;
    neu.push(a.ciRun);
  }
  if (anhang) appendFileSync(ziel, (bestehend === '' || bestehend.endsWith('\n') ? '' : '\n') + anhang);
  return { neu, zeilen, uebersprungen };
}

/** So viele jüngste CI-Läufe auf master prüft `npm run messung` auf ein Artefakt. */
const LAEUFE = 30;

/**
 * Das Holen (dünn): die Artefakte `schlupf-zeilen` der CI-Läufe, deren ID nicht in `bekannt` steht. Fehlt `gh`,
 * das Netz oder die Anmeldung, wirft die Funktion mit der Meldung von `gh`; nur „kein Artefakt" ist ein Befund je Lauf.
 */
function holeArtefakte(bekannt) {
  const laeufe = JSON.parse(execFileSync('gh', ['run', 'list', '--branch', 'master', '--workflow', 'CI', '--status', 'completed',
    '--limit', String(LAEUFE), '--json', 'databaseId'], { cwd: REPO, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }));
  const tmp = mkdtempSync(join(tmpdir(), 'messung-ci-'));
  try {
    return laeufe.map((l) => l.databaseId).filter((id) => !bekannt.has(id)).map((id) => {
      const dir = join(tmp, String(id));
      const r = spawnSync('gh', ['run', 'download', String(id), '--name', 'schlupf-zeilen', '--dir', dir], { cwd: REPO, encoding: 'utf8' });
      if (r.status === 0) return { ciRun: id, text: readFileSync(join(dir, 'schlupf-zeilen.jsonl'), 'utf8') };
      if (/no artifact|no valid artifacts|not found|expired/i.test(r.stderr)) return { ciRun: id, text: null, grund: 'kein Artefakt schlupf-zeilen (Lauf vor CR-GC-1127 oder abgelaufen)' };
      throw new Error(`gh run download ${id}: ${r.stderr.trim() || `Exit ${r.status}`}`);
    });
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
}

function sammleEin() {
  const ziel = join(REPO, 'docs', 'messung', 'testauswahl.jsonl');
  const bekannt = new Set(leseSchlupfZeilen(readFileSync(ziel, 'utf8')).flatMap((z) => (z.ciRun === undefined ? [] : [z.ciRun])));
  const r = haengeAn(ziel, holeArtefakte(bekannt));
  console.log(`[messung] ${r.zeilen} Zeile(n) aus ${r.neu.length} CI-Lauf/Läufen an docs/messung/testauswahl.jsonl angehängt.`);
  for (const u of r.uebersprungen) console.log(`[messung] Lauf ${u.ciRun}: ${u.grund}`);
}

/** Die Datei aus den Zeilen mit Vorwert; wirft bei fehlender Zeile oder fehlendem Stempel. */
export function renderStand(zeilen, stempel, wochen = []) {
  return renderStandDatei(zeilen, stempel, wochen, ZEILEN);
}

// ---------------------------------------------------------------------------
// Erhebung (laeuft im Aufruf)
// ---------------------------------------------------------------------------

function vitest(datei, json) {
  const args = ['vitest', 'run', datei];
  if (json) args.push('--reporter=json', `--outputFile=${json}`);
  const r = spawnSync('npx', args, { cwd: REPO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  return { status: r.status, text: `${r.stdout}\n${r.stderr}` };
}

async function erhebe() {
  const dist = await import(join(REPO, 'dist', 'index.js'));
  const { randbreiten } = await import(join(REPO, 'scripts', 'randbreiten.mjs'));
  const { messeGrenzmenge } = await import(join(REPO, 'scripts', 'grenzmenge.mjs'));
  const se = await import('@sigloch/contracts/se');
  const datum = new Date().toISOString().slice(0, 10);

  const m = await dist.openMeasured({ graph: join(REPO, 'docs', 'graph', 'graphcode.graph.json'), repoRoot: REPO, systemId: 'graphcode' });
  // Ohne den lokalen Pfad: die Datei ist committet, der Stempel soll auf jeder Maschine gleich lesen.
  const stempel = dist.stampLine(m.provenance).replace(`${REPO}/`, '');
  // Der Stempel ist gelesen: erst jetzt schreibt der Lauf (sonst sieht `codeStamp` die eigene Aenderung als +dirty, CR-GC-1153).
  sammleEin();
  const zeilen = [];
  const zeile = (id, kriterium, wert, urteil, extra = {}) => zeilen.push({ id, nr: NR[id] ?? '—', kriterium, wert, urteil, datum, stempel, ...extra });
  try {
    // T-V4: Marke Bau, RC-13 und Bindung aus der Readiness, Grenzmenge aus dem Skript.
    const r = await dist.bindToolsToHarness({ harness: m.harness }).graph_readiness.handler({ detail: true });
    const g = m.graph();
    const v = dist.codeVerdict({
      readiness: r,
      graph: {
        elements: g.nodes.map((n) => ({ id: n.uid, type: n.type, attributes: n.attributes ?? {} })),
        traces: g.edges.map((e) => ({ source: e.sourceId, target: e.targetId, type: e.edgeType })),
      },
    });
    const { schema, feste } = messeGrenzmenge(REPO);
    const v4 = urteilT_V4({ marken: r.marks, verdict: v, schema, feste: feste.length });
    zeile('T-V4', 'Marke Bau erreicht, Bindungsquote 100 %, kein Befund von RC-13, Verträge an der Modulgrenze 100 % modelliert', v4.wert, v4.urteil);
  } finally {
    await m.close();
  }

  // T-V2: der Live-Graph von graphcode.
  const rb = randbreiten().find((z) => z.name === 'graphcode (live)');
  const v2 = zeileT_V2(rb);
  zeile('T-V2', v2.kriterium, v2.wert, v2.urteil);

  // T-H2: Matrix gegen den Katalog, aus dem sie generiert wird.
  // Die Sichten stehen nicht in git (CR-GC-1099) und kein graph_export schreibt die Matrix: erst erzeugen, dann lesen.
  const gen = spawnSync(process.execPath, [join(REPO, 'scripts', 'regel-matrix.mjs')], { cwd: REPO, encoding: 'utf8' });
  if (gen.status !== 0) throw new Error(`scripts/regel-matrix.mjs rot: ${gen.stderr || gen.stdout}`);
  const h2 = urteilT_H2(regelMatrixAktuell(readFileSync(join(REPO, 'docs', 'views', 'regel-matrix.md'), 'utf8'), se.ALL_RULE_DEFS.map((d) => d.id)));
  zeile('T-H2', 'jede Regel steht in der Matrix, jede genannte ID existiert', h2.wert, h2.urteil);

  // T-M4: der Dauertest, strukturiert ueber den JSON-Reporter.
  const tmp = mkdtempSync(join(tmpdir(), 'messung-'));
  try {
    const out = join(tmp, 'm4.json');
    vitest('tests/steering.steer-causality.test.ts', out);
    const j = JSON.parse(readFileSync(out, 'utf8'));
    zeile('T-M4', '12/12 Prüfungen grün, 3 Rotkontrollen schlagen an', `${j.numPassedTests}/${j.numTotalTests} grün`,
      j.numTotalTests >= 12 && j.numPassedTests === j.numTotalTests ? 'bestanden' : 'nicht bestanden');
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }

  // T-E8: Median der Runde aus dem Perf-Spike.
  const e8 = vitest('tests/perf.advisory-roundtrip.spike.test.ts');
  // Die FESTE Eingabe (Leitlinie §9.3, CR-GC-665): das lebende Modell waechst, eine Schwelle darauf
  // waere eine Schwelle auf das Modellwachstum.
  const median = medianAusLog(e8.text, 'fixed');
  if (median === null) throw new Error(`messung T-E8: keine Zeile "[SPIKE fixed, …] median total=" (exit ${e8.status})`);
  zeile('T-E8', 'Runde lesen → Status → Vorschlag → Anwenden < 200 ms (feste Eingabe)', `Median ${median.ms} ms bei ${median.knoten} Knoten`,
    median.ms < 200 ? 'bestanden' : 'nicht bestanden');

  // T-E1 (Nr 12): graph_impact bei CRs mit Loeschung, aus der Dauermessung (post-commit, lokal).
  const jsonl = join(REPO, '.graphcode', 'cr-messung.jsonl');
  const e1 = zeileLoeschung(existsSync(jsonl) ? readFileSync(jsonl, 'utf8') : null);
  zeile('T-E1', '`graph_impact` bei CRs mit Löschung aufgerufen (keine Schwelle)', e1.wert, 'ohne Schwelle', e1.extra);

  // T-E2: die Whitebox (graph_impact) gegen die tatsächlich geänderten Knoten außerhalb des Umfangs der jüngsten CR-Commits (scripts/whitebox-messung.mjs).
  const { whiteboxMessung } = await import(join(REPO, 'scripts', 'whitebox-messung.mjs'));
  const wb = await whiteboxMessung(REPO);
  if (wb.urteil === 'nicht erhoben') throw new Error(`messung T-E2: nicht erhoben — ${wb.wert}`);
  zeile('T-E2', '100 % der geänderten Knoten außerhalb des Umfangs in der Whitebox aus `graph_impact` (Tiefe 1) bei |W|/|G| ≤ 0,05; Anhängepunkte als Zahl, ohne Schwelle (jüngste 10 CR-Commits)', wb.wert, wb.urteil);

  // T-O1: Kontrolle und Familie-Korpus aus scripts/kettenkennzahlen.mjs, gerechnet von `chainMetrics` (contracts).
  const { kontrolle, messeKorpus } = await import(join(REPO, 'scripts', 'kettenkennzahlen.mjs'));
  const k = kontrolle();
  const korpus = messeKorpus().filter((x) => !x.skipped);
  const o1 = urteilT_O1({
    posOk: k.posOk, negOk: k.negOk,
    chains: korpus.reduce((n, x) => n + x.chains, 0), measurable: korpus.reduce((n, x) => n + x.measurable, 0),
    graphen: korpus.length,
    nullKennzahlen: Object.entries(k.pos).filter(([, v]) => v === null).map(([name]) => name),
  });
  zeile('T-O1', 'Referenzkette reproduziert; ≥ 90 % der Ketten auswertbar', o1.wert, o1.urteil);

  // T-O5: die Greedy-Kette auf der eingefrorenen Modellkopie im Wegwerf-Store (scripts/umbau-messung.mjs, ersetzt den Spike-Test).
  const { umbauMessung, wertT_O5 } = await import(join(REPO, 'scripts', 'umbau-messung.mjs'));
  const um = await umbauMessung();
  if (um.hashVorher !== um.hashNachher || !um.storeGeloescht) throw new Error('messung T-O5: die Modellkopie hat sich geaendert oder der Wegwerf-Store blieb stehen');
  zeile('T-O5', 'Modularität Q und Innenanteil vor und nach den Umbauzügen (Probelauf im Wegwerf-Store, keine Schwelle)', wertT_O5(um.laeufe), 'ohne Schwelle');

  // T-M3 und die Groessen 3 bis 5: der Verlauf der committeten Staende, gerechnet vom Host-Paket
  // (`verlaufFuerRepo`, wie graph_readiness). Die Wochentabelle liest alle Staende, T-M3 die juengsten 24.
  const verlauf = dist.verlaufFuerRepo({ repoRoot: REPO }).states;
  const m3 = urteilT_M3(verlauf.slice(-24));
  zeile('T-M3', 'Fehler bleiben 0; eine erreichte Marke fällt nicht zurück; die Befunde je Stufe ohne Plan fallen oder sind abgenommen (hier geurteilt: Fehler und Marken)', m3.wert, m3.urteil);
  const jung = verlauf.at(-1);
  zeile('G3', 'Steuerwert und Überschreitungen je Steuerregel (keine Schwelle)', wertSteuer(jung), 'ohne Schwelle');
  zeile('G4', 'Testergebnis je Anforderung (keine Schwelle)', wertTests(jung), 'ohne Schwelle');
  zeile('G5', 'Ketten bewertbar im eigenen Modell (keine Schwelle)', wertKetten(jung), 'ohne Schwelle');

  // Groessen 6, 7, 9: die jeweils juengste Zeile je CR aus `docs/messung/testauswahl.jsonl` (Zeilen der CI-Läufe auf master, oben eingesammelt).
  const auswahl = leseSchlupfZeilen(readFileSync(join(REPO, 'docs', 'messung', 'testauswahl.jsonl'), 'utf8'));
  const dauer = wertDauer(auswahl);
  if (dauer === null) throw new Error('messung G9: keine Zeile in testauswahl.jsonl traegt `dauer`');
  zeile('G6', 'Folge ohne Schlupf, bereinigt (keine Schwelle)', wertSchlupf(auswahl, schlupfFreieFolge(auswahl)), 'ohne Schwelle');
  zeile('G7', 'Bindung der Blackbox- und Schnittstellen-Tests (keine Schwelle)', wertZusage(auswahl.at(-1)), 'ohne Schwelle');
  zeile('G9', 'Dauer Auswahl gegen Volllauf (keine Schwelle)', dauer, 'ohne Schwelle');

  // Groesse 13: wie weit der Graph-Anteil der Testauswahl reicht (CR-GC-1129) — dieselbe Funktion wie `scripts/test-selection-audit.mjs`.
  zeile('G13', 'Reichweite des Graph-Anteils der Testauswahl (keine Schwelle)', wertTestauswahl(pruefeTestauswahl({ repoRoot: REPO, commits: null }).reichweite), 'ohne Schwelle');

  return { zeilen, stempel, verlauf };
}

if (process.argv[1] && process.argv[1].endsWith('messung.mjs')) {
  const vorher = existsSync(STAND_JSON) ? parseStand(readFileSync(STAND_JSON, 'utf8')) : null;
  const { zeilen, stempel, verlauf } = await erhebe();
  const definitionen = leseDefinitionen(readFileSync(join(REPO, 'docs', 'messung', 'testdefinitionen.md'), 'utf8'), readFileSync(join(REPO, 'docs', 'messung', 'kennzahlen.md'), 'utf8'));
  const mitVor = mitVorwert(mitDefinition(zeilen, definitionen, NR), vorher);
  mkdirSync(dirname(STAND), { recursive: true });
  writeFileSync(STAND, renderStand(mitVor, stempel, wochenTabelle(verlauf)));
  writeFileSync(STAND_JSON, JSON.stringify(alsStand(mitVor, stempel), null, 2) + '\n');
  for (const id of ZEILEN) {
    const z = mitVor.find((x) => x.id === id);
    console.log(`${id.padEnd(5)} ${z.urteil.padEnd(16)} ${z.wert}`);
  }
  console.log(`→ ${STAND.slice(REPO.length + 1)}, ${STAND_JSON.slice(REPO.length + 1)}`);
}
