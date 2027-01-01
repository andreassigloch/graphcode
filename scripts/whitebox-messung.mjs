#!/usr/bin/env node
/**
 * whitebox-messung.mjs — T-E2 (Leitlinie §9.4): Enthält die Whitebox die geänderten Nachbarn des Umfangs?
 *
 * Je Job: W = die Whitebox = `graph_impact` Tiefe 1 je Umfangsknoten (`harness.impact`, die Traversierung hinter dem
 * Werkzeug); C = die Spec-Closure, wie `graph_context` sie liefert (das reale Werkzeug, kein Nachbau), und W+C = ihre
 * Vereinigung — beide nur als Zahl, ohne Urteil. Ground Truth = die Knoten, die der Schluss-Commit des Jobs tatsächlich
 * geändert hat (Inhalt ohne Laufstempel, entfernt, Kante verloren); CR- und MS-Knoten zählen nie. Der Umfang (Seeds)
 * ist trivial in W und zählt nicht als Treffer. Urteil: 100 % der geänderten Knoten außerhalb des Umfangs liegen in W,
 * und |W|/|G| ≤ 0,05. Anhängepunkte (bestehender Knoten, gleicher Inhalt, nur neue Kanten) zählen getrennt, ohne Urteil.
 *
 * Die Jobs kommen aus der Historie, nicht aus einer Liste: jeder Commit an der SSOT, dessen Nachricht einen CR des
 * Modells in Klammern nennt (`feat: … (CR-GC-123)`), ist ein Job — Seeds sind die relation-Ziele des CR im Graphen VOR
 * dem Commit plus die Knoten, die der Commit entfernt (neue Knoten kann keine Scheibe vorhersehen).
 * Gemessen wird am Graphen vor dem Commit in einem Wegwerf-Store (`openMeasured`), mit der Policy des Repos; der
 * Live-Store wird nie angefasst. Dazu die eingefrorene Kalibrier-Fixture (`beispielgraphen/dummy-slicer.graph.json`,
 * 13 Knoten) — berichtet, nicht beurteilt: auf 13 Knoten ist |W|/|G| keine Aussage.
 *
 * Herkunft: rig/minimal-whitebox Phase 1 (SPIKE-GC-minimal-whitebox, Arme A0/A/B) mit handgepflegtem Job-Set, das
 * gegen das heutige Modell gedriftet war (MOD-host-bridge, FUNC-render-* gibt es nicht mehr); hierher als S1-Messung
 * mit CR-GC-741. Die Executor-Arme des Spikes sind gefallen (CR-GC-740). Whitebox = `graph_impact` seit CR-GC-1126.
 *
 * Aufruf: node scripts/whitebox-messung.mjs [--json] [--n=10]   ·   aus `npm run messung` (Zeile T-E2)
 * @author andreas@siglochconsulting
 */
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');
const SSOT = 'docs/graph/graphcode.graph.json';

/** Die Schwelle der Leitlinie: |W|/|G| ≤ 0,05. */
export const W_ZU_G_MAX = 0.05;

/** Die Kalibrier-Fixture des Spikes (§6, J1): ein Seed, ein geänderter Knoten — prüft die Mechanik, nicht die Schwelle. */
export const KALIBRIERUNG = {
  name: 'J1',
  titel: 'Kalibrierung: 1 Knoten, Implementieren (FN-slice)',
  kalibrierung: true,
  fixture: { graph: 'beispielgraphen/dummy-slicer.graph.json', systemId: 'dummy-slicer' },
  seeds: ['FN-slice'],
  geaendert: ['FN-slice'],
  angehaengt: [],
};

/** Typen, die nie als geänderter Knoten zählen und deren Kanten keinen anderen Knoten ändern (CR-GC-1126). */
const VERWALTUNG = new Set(['CR', 'MS']);

/** Der Inhalt eines Knotens ohne die Laufstempel der Testspur: `ranAt` und `result` je Eintrag von `testRefs` (CR-GC-800). */
const inhalt = (e) => JSON.stringify(e, (k, v) => (k === 'ranAt' || k === 'result' ? undefined : v));

/**
 * Rein: die Änderungen zwischen zwei Exporten, je Knoten genau eine Klasse.
 * `hinzu` neu · `entfernt` weg · `geaendert` Inhalt ungleich (ohne Laufstempel in `testRefs`) · `kanteVerloren` Inhalt gleich,
 * aber mindestens eine Kante weg · `angehaengt` Inhalt gleich, keine Kante weg, mindestens eine neue (eine neue REQ hängt
 * sich an einen UC, eine neue FUNC an ein MOD — der Agent musste diesen Knoten kennen, verfehlt hat er ihn nicht).
 * Knoten vom Typ CR und MS kommen nirgends vor, und Kanten von oder zu ihnen zählen nicht.
 *
 * @param {{ elements: { id: string, type: string }[], traces: { source: string, target: string, type: string }[] }} vorher
 * @param {{ elements: { id: string, type: string }[], traces: { source: string, target: string, type: string }[] }} nachher
 */
export function aenderungen(vorher, nachher) {
  const verwaltung = new Set([...vorher.elements, ...nachher.elements].filter((e) => VERWALTUNG.has(e.type)).map((e) => e.id));
  const elemente = (g) => new Map(g.elements.filter((e) => !verwaltung.has(e.id)).map((e) => [e.id, inhalt(e)]));
  const a = elemente(vorher), b = elemente(nachher);
  const kanten = (g) => {
    const m = new Map();
    for (const t of g.traces) {
      if (verwaltung.has(t.source) || verwaltung.has(t.target)) continue;
      const k = `${t.source} ${t.type} ${t.target}`;
      for (const id of [t.source, t.target]) m.set(id, (m.get(id) ?? new Set()).add(k));
    }
    return m;
  };
  const ka = kanten(vorher), kb = kanten(nachher);
  const bestehend = [...b.keys()].filter((id) => a.has(id));
  const geaendert = bestehend.filter((id) => a.get(id) !== b.get(id));
  const gleich = bestehend.filter((id) => a.get(id) === b.get(id));
  const verlust = (id) => [...(ka.get(id) ?? [])].some((k) => !kb.get(id)?.has(k));
  const zugang = (id) => [...(kb.get(id) ?? [])].some((k) => !ka.get(id)?.has(k));
  return {
    hinzu: [...b.keys()].filter((id) => !a.has(id)),
    geaendert,
    entfernt: [...a.keys()].filter((id) => !b.has(id)),
    kanteVerloren: gleich.filter(verlust),
    angehaengt: gleich.filter((id) => !verlust(id) && zugang(id)),
  };
}

/**
 * Rein: der Job eines CR-Commits. Seeds = der Umfang: die relation-Ziele des CR im Graphen NACH dem Commit, soweit vorher
 * da (vorher trägt der CR-Knoten meist noch keine Kanten, sie kommen mit der Arbeit), und jeder Knoten, den der Commit
 * entfernt — nach dem Commit zeigt keine Kante mehr auf ihn. `geaendert` = die vorher vorhandenen Knoten, die der Commit
 * im Inhalt geändert, entfernt oder um eine Kante gebracht hat; Umfangsknoten sind darin enthalten und werden erst im
 * Ergebnis herausgerechnet. `angehaengt` = vorhandene Knoten, an die der Commit nur Neues hängt. Neue Knoten zählen nicht:
 * die kann keine Scheibe vorhersehen.
 */
export function jobAusCommit(crId, vorher, nachher, commit) {
  const d = aenderungen(vorher, nachher);
  const vorhanden = new Set(vorher.elements.map((e) => e.id));
  const erklaert = nachher.traces.filter((t) => t.source === crId && t.type === 'relation' && vorhanden.has(t.target)).map((t) => t.target);
  const seeds = [...new Set([...erklaert, ...d.entfernt])];
  const geaendert = [...new Set([...d.geaendert, ...d.entfernt, ...d.kanteVerloren])];
  return { name: crId, titel: `${crId} @ ${commit.slice(0, 7)}`, commit, seeds, geaendert, angehaengt: d.angehaengt, hinzu: d.hinzu.length, fixture: { graph: vorher, systemId: 'graphcode' } };
}

/**
 * Die Jobs aus der Historie: die jüngsten `n` Commits an der SSOT, deren Nachricht einen CR des heutigen Modells in
 * Klammern nennt und die mindestens einen Seed und einen geänderten oder angehängten vorhandenen Knoten haben. CR-GC-844: vorher las
 * das Skript `commitRef` am CR-Knoten. Den schreibt seit BOK-CR-060 niemand mehr, die Jobs liefen aus dem Fenster.
 */
export function jobsAusHistorie(repo = REPO, { n = 10, tiefe = 120 } = {}) {
  const git = (...a) => execFileSync('git', a, { cwd: repo, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  const heute = JSON.parse(readFileSync(join(repo, SSOT), 'utf8'));
  const crs = new Set(heute.elements.filter((e) => e.type === 'CR').map((e) => e.id));
  const zeilen = git('log', `-n${tiefe}`, '--format=%H %s', '--', SSOT).trim().split('\n').filter(Boolean);
  const jobs = [];
  for (const zeile of zeilen) {
    if (jobs.length >= n) break;
    const c = zeile.slice(0, zeile.indexOf(' '));
    const id = zeile.match(/\((CR-GC-\d+)\)/)?.[1];
    if (!id || !crs.has(id)) continue;
    const cr = { id };
    let vorher, nachher;
    try { vorher = JSON.parse(git('show', `${c}^:${SSOT}`)); nachher = JSON.parse(git('show', `${c}:${SSOT}`)); } catch { continue; }
    const job = jobAusCommit(cr.id, vorher, nachher, c);
    if (job.seeds.length && (job.geaendert.length || job.angehaengt.length)) jobs.push(job);
  }
  return jobs;
}

/** uids eines Format-E-Slices — über denselben Codec, der ihn geschrieben hat. */
export function uidsAus(codec, formatE) {
  const uids = new Set();
  for (const op of codec.parse(formatE).operations) {
    if (op.id) uids.add(op.id);
    if (op.sourceId) uids.add(op.sourceId);
    if (op.targetId) uids.add(op.targetId);
  }
  return uids;
}

/**
 * Rein: das Ergebnis eines Jobs aus seinen Mengen. `impact` = W (Whitebox), `context` = C, beide mit den Seeds.
 * `fehlt` = Seeds oder geänderte Knoten, die der Graph nicht kennt. Das Urteil liest nur W und nur die Knoten
 * außerhalb des Umfangs; C, W+C und die Anhängepunkte stehen als Zahl daneben.
 */
export function jobErgebnis(job, { G, impact, context, vorhanden }) {
  const fehlt = [...new Set([...job.seeds, ...job.geaendert].filter((u) => !vorhanden.has(u)))];
  const umfang = new Set(job.seeds);
  const draussen = job.geaendert.filter((u) => !umfang.has(u));
  const inW = draussen.filter((u) => impact.has(u));
  const vereinigung = new Set([...impact, ...context]);
  const wZuG = G ? +(impact.size / G).toFixed(3) : null;
  return {
    job: job.name, titel: job.titel, kalibrierung: job.kalibrierung === true, commit: job.commit ?? null, G,
    seeds: job.seeds.length, W: impact.size, C: context.size, V: vereinigung.size, wZuG,
    geaendert: {
      total: job.geaendert.length, umfang: job.geaendert.length - draussen.length, ausserhalb: draussen.length,
      ausserhalbInW: inW.length, fehltInW: draussen.filter((u) => !impact.has(u)),
      ausserhalbInC: draussen.filter((u) => context.has(u)).length, ausserhalbInV: draussen.filter((u) => vereinigung.has(u)).length,
    },
    angehaengt: { total: job.angehaengt.length, ausserhalbW: job.angehaengt.filter((u) => !impact.has(u)).length },
    fehlt,
    bestanden: fehlt.length === 0 && inW.length === draussen.length && wZuG !== null && wZuG <= W_ZU_G_MAX,
  };
}

/** Rein: die Zeile für den Messstand — ein Urteil über die Jobs der Historie, die Kalibrierung wird nur genannt. */
export function urteil(ergebnisse) {
  const jobs = ergebnisse.filter((e) => !e.kalibrierung);
  const kurz = (e) => {
    const g = e.geaendert;
    return `${e.job}: Umfang ${e.seeds}, außerhalb ${g.ausserhalbInW}/${g.ausserhalb} in W (graph_impact), ${g.ausserhalbInC}/${g.ausserhalb} in C (graph_context), ${g.ausserhalbInV}/${g.ausserhalb} in W+C; |W| ${e.W} (${e.wZuG ?? '—'} des Modells), |C| ${e.C}, |W+C| ${e.V}; Anhängepunkte ${e.angehaengt.total}, davon ${e.angehaengt.ausserhalbW} außerhalb W${e.fehlt.length ? ` (fehlt ${e.fehlt.join(', ')})` : ''}`;
  };
  const kal = ergebnisse.filter((e) => e.kalibrierung).map((e) => `Kalibrierung ${kurz(e)}`);
  if (jobs.length === 0) return { wert: ['kein CR-Commit mit Seeds und geänderten Knoten in der Historie', ...kal].join('; '), urteil: 'nicht erhoben' };
  const bestanden = jobs.filter((e) => e.bestanden).length;
  return {
    wert: [`${bestanden}/${jobs.length} Jobs: ${jobs.map(kurz).join('; ')}`, ...kal].join('; '),
    urteil: jobs.some((e) => e.fehlt.length) ? 'nicht erhoben' : bestanden === jobs.length ? 'bestanden' : 'nicht bestanden',
  };
}

/** Einen Job messen — Wegwerf-Store aus der Fixture (Pfad oder Graph), reale Werkzeuge, nichts nachgebaut. */
export async function messeJob(job, repo = REPO) {
  const { openMeasured } = await import(join(repo, 'dist', 'index.js'));
  const { SE_DESCRIPTOR, FormatECodec } = await import('@sigloch/graph-api-core');
  const codec = new FormatECodec(SE_DESCRIPTOR);
  const tmp = typeof job.fixture.graph === 'string' ? null : mkdtempSync(join(tmpdir(), 'whitebox-'));
  const pfad = tmp ? join(tmp, `${job.fixture.systemId}.graph.json`) : join(repo, job.fixture.graph);
  if (tmp) writeFileSync(pfad, JSON.stringify(job.fixture.graph));
  const m = await openMeasured({ graph: pfad, systemId: job.fixture.systemId, workspaceId: 'whitebox-messung', ...(tmp ? { configFrom: repo } : {}) });
  try {
    const graph = m.graph();
    const vorhanden = new Set(graph.nodes.map((n) => n.uid));
    const seeds = job.seeds.filter((s) => vorhanden.has(s));
    const impact = new Set(seeds);
    for (const s of seeds) for (const n of (await m.harness.impact({ rootId: s, depth: 1 })).nodes) impact.add(n.uid);
    const context = new Set(seeds);
    for (const s of seeds) for (const u of uidsAus(codec, (await m.tools.graph_context.handler({ id: s, depth: 1 })).formatE)) context.add(u);
    return jobErgebnis(job, { G: graph.nodes.length, impact, context, vorhanden });
  } finally {
    await m.close();
    if (tmp) rmSync(tmp, { recursive: true, force: true });
  }
}

export async function whiteboxMessung(repo = REPO, { n = 10 } = {}) {
  const ergebnisse = [];
  for (const job of [KALIBRIERUNG, ...jobsAusHistorie(repo, { n })]) ergebnisse.push(await messeJob(job, repo));
  return { ergebnisse, ...urteil(ergebnisse) };
}

if (process.argv[1] && process.argv[1].endsWith('whitebox-messung.mjs')) {
  const n = Number(process.argv.find((a) => a.startsWith('--n='))?.slice(4) ?? 10);
  const r = await whiteboxMessung(REPO, { n });
  if (process.argv.includes('--json')) console.log(JSON.stringify(r, null, 1));
  else {
    for (const e of r.ergebnisse) {
      const g = e.geaendert;
      console.log(`${e.job.padEnd(10)} ${e.commit ? e.commit.slice(0, 7) : 'fixture'} G=${e.G} Umfang=${e.seeds} |W|=${e.W} |C|=${e.C} |W+C|=${e.V} |W|/|G|=${e.wZuG} außerhalb in W ${g.ausserhalbInW}/${g.ausserhalb} in C ${g.ausserhalbInC}/${g.ausserhalb} in W+C ${g.ausserhalbInV}/${g.ausserhalb}${g.fehltInW.length ? ` (nicht in W: ${g.fehltInW.join(', ')})` : ''} Anhängepunkte ${e.angehaengt.total} (außerhalb W ${e.angehaengt.ausserhalbW}) → ${e.kalibrierung ? 'Kalibrierung' : e.bestanden ? 'bestanden' : 'nicht bestanden'}`);
    }
    console.log(`T-E2 ${r.urteil}`);
  }
}
