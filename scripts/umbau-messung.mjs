#!/usr/bin/env node
/**
 * umbau-messung.mjs — T-O5 (Leitlinie §9.4): Verbessert ein Umbauzug den Schnitt messbar? (CR-GC-1129)
 *
 * Löst `tests/arch.optimization-dry-run.spike.test.ts` ab. Der Spike war ein Test mit festen Zahlen und stand in zehn CRs rot,
 * weil fast jede Änderung an Regeln oder Vorschlägen eine Zahl verschiebt. Hier steht dieselbe Messung ohne Erwartung: sie
 * berichtet, und `npm run messung` urteilt nach dem Kriterium der Leitlinie (Modularität Q und Innenanteil steigen).
 *
 * Lauf A (greedy): auf einer eingefrorenen Kopie des Modells (`tests/fixtures/arch-dry-run.graph.json`) nimmt die Kette je
 * Runde den bestbewerteten anwendbaren Vorschlag von `graph_suggest` (Zielprofil unten, Ebene `arch`), der das
 * Chebyshev-Maximum senkt, und wendet ihn durchs echte Gate an, bis keiner mehr kommt. Q und Innenanteil werden vor der
 * Kette und nach `loadGraph()` aus dem Store gemessen. Der Lauf passiert in einem Wegwerf-Store (`openMeasured`, Disk-Kuzu in
 * einem Temp-Ordner); die Fixture wird nur gelesen, ihr Hash vorher und nachher steht im Ergebnis. Der Store des Repos
 * wird nie geöffnet.
 *
 * Der Spike kannte nur diesen einen Lauf; der Handschnitt (Lauf B) ist seit CR-GC-446 zurückgebaut.
 *
 * Aufruf: node scripts/umbau-messung.mjs [--json]   ·   aus `npm run messung` (Zeile T-O5)
 * @author andreas@siglochconsulting
 */
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { metrics, toArray, buildAdjacency, detectCommunities, modularityOf, modularityQ, EPS_AUGMENT } from '@sigloch/se-engine';
import { moduleMetrics } from '@sigloch/contracts/se';
import { openMeasured } from '../dist/surface/measured.js';
import { batchFor } from '../dist/loop/suggest.js';
import { toOntologyGraph } from '../dist/kernel/conformance.js';

const REPO = join(dirname(fileURLToPath(import.meta.url)), '..');

/** Die eingefrorene Modellkopie; Nachziehen nur per bewusstem Commit (FAQ test-kein-live-zustand). */
export const FIXTURE = join(REPO, 'tests', 'fixtures', 'arch-dry-run.graph.json');

/** Das Zielprofil von `.graphcode/target-profile.json`, hier fest, damit der Lauf von keiner Config abhängt. */
export const PROFIL = { coherence: 1, modifiability: 0.7, faultTolerance: 0.3 };

/** Harte Obergrenze der Kette: eine Kette, die nicht endet, bricht laut ab. */
export const MAX_ZUEGE = 15;

const EPS = 1e-9;

/**
 * Senkt der Vorschlag das Chebyshev-MAXIMUM oder nur den Mittelwert? Der Score ist `worst + EPS_AUGMENT · mean`.
 * Bleibt `worst` stehen, liegt `improvement` unter `EPS_AUGMENT · before`; ein Zug darüber hat das Maximum gesenkt.
 */
export function senktMaximum(s, epsAugment = EPS_AUGMENT) {
  return s.score > EPS && s.score > epsAugment * (s.verdict?.steer?.before ?? 0);
}

/** Der Zug als Text, wie ihn der Spike druckte. */
export function zugText(e) {
  if (e.op === 'merge-nodes') return `${e.target} absorbiert ${e.source}`;
  return `${e.source} -${e.type}-> ${e.target}${e.retire ? ` (retire ${e.retire.target})` : ''}`;
}

/**
 * Q des deklarierten Schnitts (`qDeklariert`), Q der natürlichen Gemeinschaften (`qReferenz`, CNM) und der Innenanteil
 * (`innen` von `verbindungen`: Blatt-Verbindungen Erzeuger×Verbraucher je FLOW, deren beide FUNC im selben MOD liegen).
 */
export function messeSchnitt(graph) {
  const typ = new Map(graph.nodes.map((n) => [n.uid, n.type]));
  const eltern = new Map();
  for (const e of graph.edges) if (e.edgeType === 'compose' && typ.get(e.sourceId) === 'FUNC' && typ.get(e.targetId) === 'FUNC') eltern.set(e.targetId, e.sourceId);
  const wurzel = (id) => { let x = id; while (eltern.has(x)) x = eltern.get(x); return x; };
  const erzeuger = new Map();
  const verbraucher = new Map();
  const jeFlow = (m, k, v) => (m.get(k) ?? m.set(k, []).get(k)).push(v);
  for (const e of graph.edges) {
    if (e.edgeType !== 'io') continue;
    if (typ.get(e.sourceId) === 'FUNC' && typ.get(e.targetId) === 'FLOW') jeFlow(erzeuger, e.targetId, e.sourceId);
    if (typ.get(e.sourceId) === 'FLOW' && typ.get(e.targetId) === 'FUNC') jeFlow(verbraucher, e.sourceId, e.targetId);
  }
  const alloziert = new Map();
  for (const e of graph.edges) if (e.edgeType === 'allocate' && typ.get(e.sourceId) === 'FUNC') alloziert.set(e.sourceId, e.targetId);
  const modVon = (f) => alloziert.get(f) ?? alloziert.get(wurzel(f));
  const paare = [];
  for (const [flow, cc] of verbraucher) for (const c of cc) for (const p of erzeuger.get(flow) ?? []) if (p !== c) paare.push({ p, c });
  const innen = paare.filter((x) => modVon(x.p) && modVon(x.p) === modVon(x.c)).length;

  const og = toOntologyGraph(graph);
  const adj = buildAdjacency(og);
  const deklariert = new Map();
  const nr = new Map();
  for (const [f, m] of alloziert) {
    if (!nr.has(m)) nr.set(m, nr.size);
    deklariert.set(f, nr.get(m));
  }
  const qDeklariert = modularityOf(adj, new Map([...detectCommunities(adj).keys()].map((k) => [k, deklariert.get(k) ?? -1])));
  return {
    r6: toArray(metrics(og, { layer: 'arch' })),
    verbindungen: paare.length,
    innen,
    innenanteil: paare.length === 0 ? 0 : innen / paare.length,
    qDeklariert,
    qReferenz: modularityQ(adj),
    nullInnen: moduleMetrics(og).filter((m) => m.cohesion && m.cohesion.internal === 0).length,
  };
}

const prozent = (x) => `${(100 * x).toFixed(1)} %`;

/**
 * Das Urteil der Zeile T-O5 aus den Läufen. Kriterium der Leitlinie: Modularität Q und Innenanteil steigen. Ein Lauf ohne
 * angewendeten Zug lässt beide stehen, also steigt keiner: „nicht bestanden". Der Wert nennt je Lauf Züge und Kennzahlen.
 */
export function urteilT_O5(laeufe) {
  if (laeufe.length === 0) return { wert: 'kein Lauf', urteil: 'nicht bestanden' };
  const teile = laeufe.map((l) => {
    const zuege = l.zuege === 0 ? '0 Züge angewendet' : `${l.zuege} ${l.zuege === 1 ? 'Zug' : 'Züge'}`;
    return `Lauf ${l.name} (${l.titel}): ${zuege}; Q ${l.vor.qDeklariert.toFixed(3)} → ${l.nach.qDeklariert.toFixed(3)}; Innenanteil ${prozent(l.vor.innenanteil)} → ${prozent(l.nach.innenanteil)}`;
  });
  const steigt = (l) => l.zuege > 0 && l.nach.qDeklariert > l.vor.qDeklariert && l.nach.innenanteil > l.vor.innenanteil;
  return { wert: teile.join('; '), urteil: laeufe.every(steigt) ? 'bestanden' : 'nicht bestanden' };
}

/** Lauf A: die Greedy-Kette durchs Gate. Schreibt nur in den Store von `m`. */
export async function laufGreedy(m) {
  const vor = messeSchnitt(m.harness.getGraph());
  const angewendet = new Set();
  const zuege = [];
  let engpass = null;
  let uebrig = 0;
  for (let n = 1; n <= MAX_ZUEGE; n++) {
    const res = await m.tools.graph_suggest.handler({ target: PROFIL, k: 20, layer: 'arch' });
    const anwendbar = res.suggestions.filter((s) => s.applicable && s.edit);
    engpass = res.suggestions.find((s) => s.verdict?.steer?.worstAt)?.verdict.steer.worstAt ?? engpass;
    const best = anwendbar.find((s) => senktMaximum(s) && !angewendet.has(`${s.edit.source}->${s.edit.target}`));
    if (!best) {
      uebrig = anwendbar.filter((s) => !senktMaximum(s)).length;
      break;
    }
    const g = await m.harness.mutate(batchFor(best.edit));
    if (!g.success) throw new Error(`umbau-messung: das Gate wies Zug ${n} ab (${best.ruleId}): ${g.violations.map((v) => `${v.ruleId}: ${v.message}`).join(' | ')}`);
    angewendet.add(`${best.edit.source}->${best.edit.target}`);
    zuege.push({ regel: best.ruleId, zug: zugText(best.edit), versprochen: best.score });
    if (n === MAX_ZUEGE) throw new Error(`umbau-messung: die Kette endete nicht nach ${MAX_ZUEGE} Zügen`);
  }
  // Endwerte aus dem Store, nicht aus der Arbeitskopie.
  await m.harness.loadGraph();
  return { name: 'A', titel: 'greedy', zuege: zuege.length, zugListe: zuege, vor, nach: messeSchnitt(m.harness.getGraph()), engpass, uebrig };
}

const sha256 = (pfad) => createHash('sha256').update(readFileSync(pfad)).digest('hex');

/** Alle Läufe auf einer Modellkopie. Die Kopie wird nur gelesen; ihr Hash vorher und nachher steht im Ergebnis. */
export async function umbauMessung(graph = FIXTURE) {
  const start = Date.now();
  const hashVorher = sha256(graph);
  const m = await openMeasured({ graph, systemId: 'umbau-messung' });
  let lauf;
  try {
    lauf = await laufGreedy(m);
  } finally {
    await m.close();
  }
  return { laeufe: [lauf], hashVorher, hashNachher: sha256(graph), storeGeloescht: !existsSync(m.storeRoot), dauerMs: Date.now() - start };
}

if (process.argv[1] && process.argv[1].endsWith('umbau-messung.mjs')) {
  const r = await umbauMessung();
  const u = urteilT_O5(r.laeufe);
  if (process.argv.includes('--json')) console.log(JSON.stringify({ ...r, ...u }, null, 1));
  else {
    for (const l of r.laeufe) for (const z of l.zugListe) console.log(`Lauf ${l.name} [${z.regel}] ${z.zug}`);
    console.log(`T-O5 ${u.urteil}: ${u.wert} (${Math.round(r.dauerMs / 1000)} s)`);
  }
}
