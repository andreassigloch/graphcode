#!/usr/bin/env node
/**
 * `npm run schlupf:ci [-- --limit <n>]` (CR-GC-1047) — misst den Schlupf aus den CI-Läufen auf master.
 *
 * Schlupf = ein roter Test der vollen Suite, der außerhalb der Auswahl lag, die `verify:code` für die
 * Änderung eines CR trifft. Die volle Suite fährt CI bei jedem Push, in zwei Hälften (vitest --shard);
 * jede Hälfte lädt ihren JSON-Bericht als Artefakt `vitest-<n>` hoch. Dieses Skript liest je CI-Lauf
 * beide Berichte, nimmt die CR-Kennungen aus der Commit-Nachricht und schreibt je CR eine Zeile nach
 * `docs/messung/testauswahl.jsonl`. Herkunft der Zeile ist die ID des CI-Laufs (`ciRun`).
 *
 * Änderung eines CR = alle Dateien der Commits bis zum Commit des Laufs, deren Nachricht die CR-ID trägt.
 * Auswahl und Zusage kommen aus denselben Funktionen wie `verify:code` (`planCodeLane`/`selectForChange`).
 * Graph, Zusage und Grenzmenge sind die des Arbeitsbaums: das Skript läuft auf aktuellem master, nach `npm run build`.
 * Es meldet nichts an `graph_test_ingest`; ein CI-Bericht gehört nicht zu diesem Store.
 *
 * Ein Lauf ohne beide Berichte, ohne Ergebnis success/failure oder mit Bericht ohne Beleg (`laufUrteil`)
 * ergibt keine Zeile. Ein Lauf, dessen ID schon in der Datei steht, wird übersprungen.
 *
 * @author andreas@siglochconsulting
 */
import { execFileSync } from 'node:child_process';
import { appendFileSync, existsSync, mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildContext, planCodeLane, selectForChange } from '../dist/projections/test-selection-audit.js';
import { blackboxBindung, crIdsAusNachricht, dauerVon, laufUrteil, leseSchlupfZeilen, schlupfVon, SchlupfZeileSchema } from '../dist/projections/test-schlupf.js';
import { INCLUDED as MODEL_TESTS } from './model-test-set.mjs';
import { messeGrenzmenge } from './grenzmenge.mjs';

/** So viele Läufe liest das Skript über `--limit` hinaus, um für den ältesten einen Vorlauf mit Urteil zu finden. */
const VORLAUF = 10;

/** Berichte nennen absolute Pfade des CI-Rechners; alle Testdateien liegen unter `tests/` (vitest.config include). */
export const relativ = (abs) => abs.slice(abs.indexOf('/tests/') + 1);

/**
 * Die Zeilen eines CI-Laufs, je CR eine. Rein: Berichte, Ergebnis und Änderung kommen als Argument.
 * @param {{ ciRun: number, at: string, code: string, nachricht: string, erfolg: boolean, berichte: string[],
 *   dateienJeCr: (cr: string) => string[], ctx: any, zusage: any, grenzmenge?: any, modelTests?: readonly string[] }} lauf
 * @returns {{ beleg: false, grund: string } | { beleg: true, zeilen: any[] }}
 */
export function zeilenAusLauf({ ciRun, at, code, nachricht, erfolg, berichte, dateienJeCr, ctx, zusage, grenzmenge, modelTests = [] }) {
  const crs = crIdsAusNachricht(nachricht);
  if (crs.length === 0) return { beleg: false, grund: 'keine CR-Kennung in der Commit-Nachricht' };
  // Zwei Hälften, ein Bericht: die Ergebnisse je Datei zusammenlegen, jede Datei läuft in genau einer Hälfte.
  const testResults = berichte.flatMap((b) => JSON.parse(b).testResults);
  const bericht = JSON.stringify({ testResults });
  const urteil = laufUrteil({ status: erfolg ? 0 : 1, signal: null, bericht }, relativ);
  if (!urteil.beleg) return { beleg: false, grund: urteil.grund };
  const zeilen = crs.map((cr) => {
    const files = dateienJeCr(cr);
    const plan = planCodeLane(files, ctx, { modelTests });
    const auswahl = selectForChange(files, ctx);
    const spur = plan.lane;
    const gewaehlt = spur === 'CODE' ? plan.files : ctx.allTests;
    const { schlupf, schlupfNurGraph } = schlupfVon(urteil.rot, gewaehlt, auswahl.graphOnly);
    return SchlupfZeileSchema.parse({
      cr,
      at,
      code,
      spur,
      ausgewaehlt: spur === 'CODE' ? plan.files.length : urteil.gesamt,
      ausGraph: auswahl.graphOnly.length,
      gesamt: urteil.gesamt,
      rot: urteil.rot,
      schlupf,
      schlupfNurGraph,
      zusage,
      dauer: dauerVon(bericht, gewaehlt, relativ),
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

function main(argv) {
  const li = argv.indexOf('--limit');
  const limit = li >= 0 ? Number(argv[li + 1]) : 20;
  if (!Number.isInteger(limit) || limit < 1) {
    console.error('Usage: node scripts/schlupf-aus-ci.mjs [--limit <n>]');
    process.exit(2);
  }
  const repoRoot = execFileSync('git', ['rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  const git = (args) => execFileSync('git', args, { cwd: repoRoot, encoding: 'utf8' });
  const ziel = join(repoRoot, 'docs/messung/testauswahl.jsonl');
  const bekannt = new Set(leseSchlupfZeilen(readFileSync(ziel, 'utf8')).flatMap((z) => (z.ciRun === undefined ? [] : [z.ciRun])));
  const laeufe = JSON.parse(
    execFileSync('gh', ['run', 'list', '--branch', 'master', '--workflow', 'CI', '--status', 'completed', '--limit', String(limit + VORLAUF),
      '--json', 'databaseId,headSha,conclusion,createdAt'], { cwd: repoRoot, encoding: 'utf8' }),
  );
  const ctx = buildContext(repoRoot);
  const zusage = blackboxBindung(ctx.graph);
  const gm = messeGrenzmenge(repoRoot);
  const grenzmenge = Object.fromEntries(gm.r.map((x) => [x.typ, { pflicht: x.pflicht, da: x.da }]));
  let geschrieben = 0;
  for (let i = Math.min(limit, laeufe.length) - 1; i >= 0; i--) {
    const l = laeufe[i];
    const id = l.databaseId;
    const sag = (t) => console.error(`[schlupf:ci] Lauf ${id} (${l.headSha.slice(0, 8)}): ${t}`);
    if (bekannt.has(id)) continue;
    if (l.conclusion !== 'success' && l.conclusion !== 'failure') { sag(`übersprungen, Ergebnis ${l.conclusion}.`); continue; }
    const basis = basisVon(laeufe, i);
    if (!basis) { sag(`kein Vorlauf mit Urteil unter den ${laeufe.length} gelesenen Läufen — übersprungen.`); continue; }
    try { for (const c of [basis, l.headSha]) git(['cat-file', '-e', `${c}^{commit}`]); } catch { sag('Commit fehlt lokal (git fetch) — übersprungen.'); continue; }
    const imBaum = new Set(git(['ls-tree', '-r', '--name-only', l.headSha]).split('\n').filter(Boolean));
    const dateienJeCr = (cr) => {
      const fassung = `${cr}([^0-9A-Z]|$)`;
      const aus = git(['log', l.headSha, '--extended-regexp', `--grep=${fassung}`, '--name-only', '--format=']).split('\n').filter(Boolean);
      return [...new Set(aus)].filter((f) => imBaum.has(f));
    };
    const tmp = mkdtempSync(join(tmpdir(), 'schlupf-ci-'));
    try {
      execFileSync('gh', ['run', 'download', String(id), '--pattern', 'vitest-*', '--dir', tmp], { cwd: repoRoot, stdio: 'pipe' });
      const berichte = [1, 2].map((n) => join(tmp, `vitest-${n}`, 'vitest-report.json'));
      const fehlt = berichte.filter((p) => !existsSync(p));
      if (fehlt.length > 0) { sag(`${fehlt.length} von 2 Berichten fehlen — übersprungen.`); continue; }
      const r = zeilenAusLauf({
        ciRun: id, at: l.createdAt, code: l.headSha.slice(0, 8), nachricht: git(['log', '--format=%B', `${basis}..${l.headSha}`]),
        erfolg: l.conclusion === 'success', berichte: berichte.map((p) => readFileSync(p, 'utf8')),
        dateienJeCr, ctx, zusage, grenzmenge, modelTests: MODEL_TESTS,
      });
      if (!r.beleg) { sag(`keine Zeile — ${r.grund}`); continue; }
      for (const z of r.zeilen) {
        appendFileSync(ziel, JSON.stringify(z) + '\n');
        geschrieben++;
        sag(`${z.cr}: Spur ${z.spur}, Auswahl ${z.ausgewaehlt}/${z.gesamt}, rot ${z.rot.length}, Schlupf ${z.schlupf.length}.`);
        for (const f of z.schlupf) console.error(`[schlupf:ci]   Schlupf: ${f}`);
      }
    } catch (err) {
      sag(`GESCHEITERT — ${err.message}`);
    } finally {
      rmSync(tmp, { recursive: true, force: true });
    }
  }
  console.error(`[schlupf:ci] ${geschrieben} Zeile(n) nach docs/messung/testauswahl.jsonl geschrieben.`);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) main(process.argv.slice(2));
