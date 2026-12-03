/**
 * CR-GC-436 — Spike: Architektur-Optimierung von graphcode als TROCKENÜBUNG,
 * diesmal am ECHTEN Gate (Nachtrag 2; der erste Nachtrag war eine In-Memory-
 * Simulation, weil CR-GC-435 — Umhängen — noch fehlte).
 *
 * TROCKENÜBUNG heißt: der produktive Graph/Store wird NICHT verändert.
 * `docs/graph/graphcode.graph.json` wird nur GELESEN (Hash vorher = nachher,
 * am Ende jedes Laufs geprüft). Je Lauf ein eigener Disk-Kuzu in mkdtempSync
 * (nie :memory:, nie der Repo-Store), danach rmSync. Alle Züge gehen durch
 * `harness.mutate()`; Endwerte werden per `loadGraph()` AUS DEM STORE
 * zurückgelesen, nicht aus der Arbeitskopie. Währung: layer:'arch'.
 *
 * ZWEI LÄUFE (Muster CR-GC-430, `steering.divergence-two-profiles.test.ts`):
 *
 *   Lauf A — GREEDY: nimm je Runde die bestbewertete ANWENDBARE Suggestion aus
 *            `graph_suggest` (Zielprofil aus .graphcode/target-profile.json:
 *            coherence 1 · modifiability 0.7 · faultTolerance 0.3), wende sie
 *            als Verbund-Batch [delete-edge(retire), add-edge] durchs Gate an,
 *            bis nichts Positives mehr kommt. Das ist die Reichweite des
 *            heutigen Autopiloten — erst seit CR-GC-435 überhaupt > 0 Züge.
 *
 *            CR-GC-488: sie ist WIEDER 0, und das ist ein Befund, kein Defekt.
 *            Seit CR-SM-292 rankt der veröffentlichte Score nach CHEBYSHEV, also
 *            nach dem MAXIMUM der vier normierten Überschüsse. Auf diesem Graphen
 *            ist dieses Maximum `BW-02 @ FUNC-block-grounding` mit 19 querenden
 *            SCHEMA-Verträgen gegen eine Schwelle von 4 (normiert 3.75). Eine
 *            zusätzliche Kante kann Randbreite nur ERHÖHEN; senken kann sie nur
 *            ein Merge zweier Verträge, die BEIDE diesen Rand queren, oder ein
 *            Umhängen. Die vier anwendbaren Merges liegen an anderen FLOWs.
 *
 *            Der Test misst deshalb ab hier nicht mehr „mindestens ein Zug",
 *            sondern WARUM keiner kommt: 19 Verträge über einen Rand löst man
 *            durch Zerlegen dieses Blocks, nicht durch einen Zug, den ein
 *            Optimierer findet. Die Zahl steht dem Menschen längst zur Verfügung
 *            (`graph_metrics`, und in graph-view-edit sichtbar) — der erste Zug
 *            ist hier von Hand, und das ist die richtige Arbeitsteilung. Ein
 *            Score, der stattdessen Plateau-Züge belohnte, wäre die Summen-Logik
 *            zurück, die CR-SM-292 gerade entfernt hat: Kompensation verdeckt das
 *            Maximum, und der Autopilot arbeitete an allem ausser am Engpass.
 *
 *            CR-GC-510: seit graphVersion 261 (Bus-FLOWs je Verbindung aufgetrennt)
 *            kommt EIN Zug, ein Plateau-Merge (FLOW-formatE-artifact-agent absorbiert
 *            FLOW-formatE-artifact-read-tools, versprochen < 1e-4). Er legt zwei eben
 *            getrennte Verbindungen mit gemeinsamem SCHEMA wieder zusammen; der Zug aus
 *            CR-GC-509 (FLOW-mutate-cmd absorbiert FLOW-candidate-batch, am Stand 258
 *            gegengemessen) hat mit FLOW-mutate-cmd sein Subjekt verloren. Der Score ist
 *            `worst + EPS_AUGMENT · mean`; der Merge senkt nur den Mittelwert, nicht das
 *            Maximum (Befund-Bilanz 0/0, auf dem Zielprofil realisiert −0.004). Die
 *            Aussage bleibt: kein Zug am Engpass.
 *            CR-SM-309: seit IO-02 am Gate blockt und OP-MERGE nur echte Duplikate
 *            vorschlägt, ist der Aktionsraum am Repo-Graphen LEER — die Merges der
 *            Plateau-Kette legten je zwei Produzenten in einen FLOW.
 *   Lauf B — HANDSCHNITT: ZURÜCKGEBAUT mit CR-GC-446 (Begründung am Platz des
 *            Laufs weiter unten). Sein Subjekt — der 17-MOD-SSOT — existiert
 *            nicht mehr; der Schnitt ist seit CR-GC-446 am echten Modell
 *            vollzogen, auf FÜNF Module.
 *
 * Der Test URTEILT nicht über GO/No-Go — er misst und druckt den Messblock;
 * die Zahlen stehen im CR, die Entscheidung liegt beim Auftraggeber.
 *
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { createHash } from 'node:crypto';
import { mkdtempSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { metrics, toArray, buildAdjacency, detectCommunities, modularityOf, modularityQ, EPS_AUGMENT } from '@sigloch/se-engine';
import { moduleMetrics } from '@sigloch/contracts/se';
import type { MutateCommand } from '@sigloch/contracts/harness';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import { bindToolsToHarness } from '../src/surface/mcp-tools.js';
import type { MCPToolRegistry } from '../src/kernel/tool-contract.js';
import { toOntologyGraph } from '../src/kernel/conformance.js';
import { makeSteeringConfig, type FixtureGraph } from './fixtures/steering-graphs.js';
import { batchFor, type GraphSuggestResult } from '../src/loop/suggest.js';

/**
 * CR-GC-1023: eingefrorene Kopie des eigenen Modells (Commit 76f1b825, graphVersion des Stands), nicht die
 * lebende SSOT — sonst musste der Test nach jeder Modellaenderung neu eingemessen werden (FAQ
 * test-kein-live-zustand). Nachziehen nur per bewusstem Commit: Datei ersetzen, FIXTURE_SHA256 und die
 * gemessenen Erwartungen unten im selben Commit.
 */
const REPO_GRAPH = join(__dirname, 'fixtures', 'arch-dry-run.graph.json');
// CR-GC-1074 (2026-12-03): Hash neu, weil die Fixture `rules_evaluate` (gelöscht in CR-GC-1065) durch
// `rules_get_violations` ersetzt (20 Textstellen in zwei Dateien). Alle Erwartungen unten unverändert;
// Lauf A gibt dieselben Zahlen aus wie vor der Änderung. Vorheriger Hash: 6f1f0864…7d50.
const FIXTURE_SHA256 = '18760c86aff2daf14f695e04f47d91cec4d37bde837e04787d3dd355f85f4390';

/** Das hinterlegte Zielprofil (.graphcode/target-profile.json) — hier fest im
 *  Test, damit der Lauf nicht von einer Config im Temp-repoRoot abhängt. */
const PROFILE = { coherence: 1, modifiability: 0.7, faultTolerance: 0.3 };

const DIMS = ['modifiability', 'faultTolerance', 'flowEfficiency', 'coherence', 'viability', 'scalability'] as const;
const EPS = 1e-9;

/**
 * CR-GC-696D — senkt der Zug das Chebyshev-MAXIMUM, oder nur den Mittelwert?
 *
 * Der Score ist `worst + EPS_AUGMENT · mean` (se-engine `steerScore`), `improvement` die
 * Differenz. Bleibt `worst` stehen, ist `improvement = EPS_AUGMENT · (mean_vorher − mean_nachher)
 * ≤ EPS_AUGMENT · mean_vorher ≤ EPS_AUGMENT · before` (mean ≤ worst ≤ score). Ein Zug ueber dieser
 * Schranke hat also nachweislich das Maximum gesenkt; darunter ist er ein PLATEAU-Zug — genau
 * die Sorte, die dieser Spike seit CR-GC-488/510 nicht als Reichweite zaehlt ("Kompensation
 * verdeckt das Maximum").
 *
 * Bis hierher stand als Schwelle `score > EPS` (1e-9), unter der Aufloesung der Augmentation.
 * Das war harmlos, solange der Aktionsraum fast leer war. Seit CR-SM-356 liefert se-engine
 * Umhaenge-Zuege fuer BW-02/CR-01 (compose-Eltern, Allokation), und davon gibt es beliebig
 * viele, die je einen Term ein wenig senken: gemessen 15 Zuege, davon 11 mit score < 1e-3 bei
 * unveraendertem Steuerwert — die Kette rannte in den Deckel, statt am Optimum zu stehen.
 */
const lowersMaximum = (s: GraphSuggestResult['suggestions'][number]): boolean =>
  s.score > EPS && s.score > EPS_AUGMENT * (s.verdict?.steer?.before ?? 0);
/** Harte Obergrenze für die Greedy-Kette — nicht-terminierend soll laut scheitern. */
const MAX_STEPS = 15;

// ---------------------------------------------------------------------------
// Rig — identisch zu suggest.rehang.test.ts: Disk-Kuzu, echtes Gate.
// ---------------------------------------------------------------------------

interface Rig {
  tmp: string;
  harness: GraphCodeHarness;
  tools: MCPToolRegistry;
}

async function makeRig(): Promise<Rig> {
  const fixture = JSON.parse(readFileSync(REPO_GRAPH, 'utf8')) as FixtureGraph;
  const tmp = mkdtempSync(join(tmpdir(), 'graphcode-arch-dry-run-'));
  const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(tmp, 'kuzu') });
  const harness = new GraphCodeHarness(makeSteeringConfig(tmp), storage);
  await harness.initialize();
  await harness.importGraph(fixture);
  return { tmp, harness, tools: bindToolsToHarness(harness) };
}

async function dropRig(rig: Rig): Promise<void> {
  await rig.harness.close();
  rmSync(rig.tmp, { recursive: true, force: true });
}

const sha256 = (path: string) => createHash('sha256').update(readFileSync(path)).digest('hex');

// ---------------------------------------------------------------------------
// Messwerk — dieselben Instrumente wie die beiden In-Memory-Skripte
// (CR-GC-436 Lauf A/B), damit die Zahlen vergleichbar sind.
// ---------------------------------------------------------------------------

interface Snapshot {
  r6: number[];
  /** Blatt-Verbindungen (producer×consumer je FLOW, FUNC-Blattpaare) + Anteil intern. */
  pairs: number;
  intra: number;
  /** Modularität des DEKLARIERTEN Schnitts + CNM-Referenz (natürliche Communities). */
  qDecl: number;
  qRef: number;
  mods: { id: string; funcs: number; int: number; ext: number; ratio: number }[];
  nulls: number;
}

function measure(h: GraphCodeHarness): Snapshot {
  const graph = h.getGraph();
  const type = new Map(graph.nodes.map((n) => [n.uid, n.type]));
  const parent = new Map<string, string>();
  for (const e of graph.edges)
    if (e.edgeType === 'compose' && type.get(e.sourceId) === 'FUNC' && type.get(e.targetId) === 'FUNC')
      parent.set(e.targetId, e.sourceId);
  const top = (id: string) => {
    let x = id;
    while (parent.has(x)) x = parent.get(x)!;
    return x;
  };
  const prod = new Map<string, string[]>();
  const cons = new Map<string, string[]>();
  for (const e of graph.edges) {
    if (e.edgeType !== 'io') continue;
    if (type.get(e.sourceId) === 'FUNC' && type.get(e.targetId) === 'FLOW')
      (prod.get(e.targetId) ?? prod.set(e.targetId, []).get(e.targetId)!).push(e.sourceId);
    if (type.get(e.sourceId) === 'FLOW' && type.get(e.targetId) === 'FUNC')
      (cons.get(e.sourceId) ?? cons.set(e.sourceId, []).get(e.sourceId)!).push(e.targetId);
  }
  const alloc = new Map<string, string>();
  for (const e of graph.edges)
    if (e.edgeType === 'allocate' && type.get(e.sourceId) === 'FUNC') alloc.set(e.sourceId, e.targetId);
  const modOf = (f: string) => alloc.get(f) ?? alloc.get(top(f));
  const pairs: { p: string; c: string }[] = [];
  for (const [fl, cc] of cons) for (const c of cc) for (const p of prod.get(fl) ?? []) if (p !== c) pairs.push({ p, c });
  const intra = pairs.filter((x) => modOf(x.p) && modOf(x.p) === modOf(x.c)).length;

  const og = toOntologyGraph(graph);
  const adj = buildAdjacency(og);
  const decl = new Map<string, number>();
  {
    let i = 0;
    const idx = new Map<string, number>();
    for (const [f, m] of alloc) {
      if (!idx.has(m)) idx.set(m, i++);
      decl.set(f, idx.get(m)!);
    }
  }
  const qDecl = modularityOf(adj, new Map([...detectCommunities(adj).keys()].map((k) => [k, decl.get(k) ?? -1])));
  const mm = moduleMetrics(og).filter((m) => m.cohesion);
  return {
    r6: toArray(metrics(og, { layer: 'arch' })),
    pairs: pairs.length,
    intra,
    qDecl,
    qRef: modularityQ(adj),
    mods: mm
      .map((m) => ({
        id: m.moduleId,
        funcs: m.allocatedFuncs,
        int: m.cohesion!.internal,
        ext: m.cohesion!.external,
        ratio: m.cohesion!.ratio,
      }))
      .sort((a, b) => a.ratio - b.ratio),
    nulls: mm.filter((m) => m.cohesion!.internal === 0).length,
  };
}

/** Verstoß-Schlüssel ruleId@elementId über rules_get_violations (scope all) — für die Bilanz
 *  geschlossen/neu entstanden (Kill-Kriterium 3). */
async function findingKeys(tools: MCPToolRegistry): Promise<Set<string>> {
  const ev = (await tools.rules_get_violations.handler({ scope: 'all', detail: 'summary' })) as {
    violations: { ruleId: string; severity: string; elementId?: string }[];
  };
  return new Set(ev.violations.map((v) => `${v.ruleId}@${v.elementId ?? '-'}`));
}

const byRule = (keys: Set<string>) => {
  const m = new Map<string, number>();
  for (const k of keys) {
    const r = k.split('@')[0];
    m.set(r, (m.get(r) ?? 0) + 1);
  }
  return [...m.entries()].sort((a, b) => b[1] - a[1]).map(([r, n]) => `${r}×${n}`).join(' ');
};

const unit = (w: Partial<Record<(typeof DIMS)[number], number>>) => {
  const v = DIMS.map((d) => w[d] ?? 0);
  const n = Math.sqrt(v.reduce((s, x) => s + x * x, 0));
  return n < 1e-12 ? v : v.map((x) => x / n);
};
/** Projektion einer ℝ⁶-Bewegung auf die Zielprofil-Einheitsrichtung — EINE Zahl je Lauf. */
const along = (start: number[], end: number[]) =>
  end.reduce((s, x, i) => s + (x - start[i]) * unit(PROFILE)[i], 0);

const fmt = (v: number[]) => `[${v.map((x) => x.toFixed(3)).join(', ')}]`;

function printSnapshot(label: string, s: Snapshot): void {
  console.log(`\n== ${label}`);
  console.log(`   ℝ⁶(arch) ${fmt(s.r6)}   (${DIMS.join(', ')})`);
  console.log(
    `   Blatt: ${s.pairs} Verbindungen, intern ${s.intra} (${((100 * s.intra) / s.pairs).toFixed(1)} %) · ` +
      `Q(deklariert)=${s.qDecl.toFixed(3)} (CNM-Referenz ${s.qRef.toFixed(3)}) · 0-intern: ${s.nulls}/${s.mods.length}`,
  );
  for (const m of s.mods)
    console.log(
      `   ${m.id.padEnd(22)} FUNCs ${String(m.funcs).padStart(2)} · int ${String(m.int).padStart(3)} / ext ${String(
        m.ext,
      ).padStart(3)} / ratio ${m.ratio.toFixed(2)}`,
    );
}

function printBalance(before: Set<string>, after: Set<string>): void {
  const closed = [...before].filter((k) => !after.has(k));
  const opened = [...after].filter((k) => !before.has(k));
  console.log(`   Befund-Bilanz: geschlossen ${closed.length} [${byRule(new Set(closed))}]`);
  console.log(`                  neu         ${opened.length} [${byRule(new Set(opened))}]`);
}

// ---------------------------------------------------------------------------
// Lauf A — greedy über graph_suggest, jeder Zug durchs echte Gate.
// ---------------------------------------------------------------------------

describe('CR-GC-436 Nachtrag 2: Trockenübung am echten Gate (Repo-Graph, Disk-Kuzu)', () => {
  it('Lauf A — greedy: Reichweite des Autopiloten nach CR-GC-435', async () => {
    const ssot = sha256(REPO_GRAPH);
    // Die Vorlage ist die, gegen die die Erwartungen gemessen sind — sonst Abbruch statt Fehlmessung.
    expect(ssot).toBe(FIXTURE_SHA256);
    const rig = await makeRig();
    try {
      // Schritt 0 — Grammatik pinnen: gegen welche contracts-Version wird gemessen?
      const contractsVersion = (
        JSON.parse(readFileSync(join(__dirname, '..', 'node_modules/@sigloch/contracts/package.json'), 'utf8')) as {
          version: string;
        }
      ).version;
      const graphVersion = (JSON.parse(readFileSync(REPO_GRAPH, 'utf8')) as { graphVersion: number }).graphVersion;

      // Schritt 0 — Baseline-Vorlast: bestehende Verstöße sind kein Spike-Ergebnis
      // (das Gate blockt nur auf NEU eingeführten, src/harness.ts Delta-Semantik).
      const base = await findingKeys(rig.tools);
      const start = measure(rig.harness);
      console.log(`\n#### LAUF A (greedy) — contracts ${contractsVersion} (Link-Modus), graphVersion ${graphVersion}`);
      console.log(`   Baseline-Vorlast: ${base.size} Verstöße [${byRule(base)}]`);
      printSnapshot('Lauf A — START (aus dem Store)', start);

      const applied = new Set<string>();
      const steps: { n: number; ruleId: string; edit: string; promised: number }[] = [];
      let leftover = 0;
      /**
       * CR-GC-543: die uebrig gebliebenen Vorschlaege als LISTE, nicht nur als Zahl.
       * Als CR-GC-540 den Test rot machte, sagte er "1" und nicht welcher — die
       * Zuordnung kostete einen Bisect ueber drei Snapshots.
       */
      let rest: GraphSuggestResult['suggestions'] = [];
      /**
       * CR-GC-488: der DOMINIERENDE Term des Chebyshev-Scores — `worstAt` aus dem
       * Gate-Advisory. Ohne ihn ist eine Reichweite von 0 nicht lesbar: "kein Zug"
       * und "kein Zug FÜR DIESEN Engpass" sind verschiedene Aussagen.
       */
      let dominant: { ruleId: string; elementId: string } | null = null;
      for (let n = 1; n <= MAX_STEPS; n++) {
        const res = (await rig.tools.graph_suggest.handler({ target: PROFILE, k: 20, layer: 'arch' })) as GraphSuggestResult;
        const applicable = res.suggestions.filter((s) => s.applicable && s.edit);
        // CR-SM-309: aus ALLEN beurteilten Vorschlaegen, nicht nur den anwendbaren — sonst ist der
        // Engpass bei leerem Aktionsraum unlesbar, und genau dann braucht man ihn.
        dominant = res.suggestions.find((s) => s.verdict?.steer?.worstAt)?.verdict!.steer!.worstAt ?? dominant;
        const best = applicable.find(
          (s) => lowersMaximum(s) && !applied.has(`${s.edit!.source}->${s.edit!.target}`),
        );
        if (!best) {
          // Erschöpfung: nichts Anwendbares hilft dem Ziel mehr. Was noch auf dem
          // Tisch liegt (anwendbar, aber Δm·t̂ ≤ 0), ist Teil der Reichweiten-Aussage.
          rest = applicable.filter((s) => !lowersMaximum(s));
          leftover = rest.length;
          // CR-GC-543: die Übriggebliebenen BENENNEN, nicht nur zählen. Als der Test bei
          // CR-GC-540 rot wurde, sagte er „1" und nicht welcher — die Zuordnung kostete
          // einen Bisect über drei Snapshots. Eine Zahl ohne Namen ist kein Befund.
          for (const s of rest) {
            console.log(`   übrig: [${s.ruleId}] ${s.elementId} · score ${s.score.toFixed(4)} · ` +
              `${s.edit ? `${s.edit.op ?? 'add-edge'} ${s.edit.source}->${s.edit.target}` : 'ohne Edit'}`);
          }
          break;
        }
        const e = best.edit!;
        // CR-GC-444: DIESELBE Batch-Bildung wie graph_suggest (`batchFor`) — der
        // Autopilot darf den Verbund nicht ein zweites Mal nachbauen, sonst wendet
        // er etwas anderes an, als der dryRun beurteilt hat (hier gemessen: der
        // Merge-Vorschlag wurde als add-edge FLOW→FLOW abgeschickt und starb an R-18).
        const g = await rig.harness.mutate(batchFor(e));
        expect(
          g.success,
          `Gate wies Zug ${n} ab (${best.ruleId}): ${g.violations.map((v) => `${v.ruleId}: ${v.message}`).join(' | ')}`,
        ).toBe(true);
        applied.add(`${e.source}->${e.target}`);
        steps.push({
          n,
          ruleId: best.ruleId,
          edit:
            e.op === 'merge-nodes'
              ? `${e.target} absorbiert ${e.source}${e.merges?.length ? ` (+ ${e.merges.map((m) => `${m.target}←${m.source}`).join(', ')})` : ''}`
              : `${e.source} -${e.type}-> ${e.target}${e.retire ? ` (retire ${e.retire.target})` : ''}`,
          promised: best.score,
        });
        const st = best.verdict!.steer!;
        console.log(`   Zug ${n}. [${best.ruleId}] @${best.elementId} · Steuerwert ${st.before.toFixed(3)} -> ${st.after.toFixed(3)} · danach am schlimmsten ${st.worstAt ? `${st.worstAt.ruleId} @ ${st.worstAt.elementId}` : '-'}`);
      }
      expect(steps.length, 'Greedy-Kette terminierte nicht (MAX_STEPS)').toBeLessThan(MAX_STEPS);

      // Endwerte AUS DEM STORE, nicht aus der Arbeitskopie.
      await rig.harness.loadGraph();
      const end = measure(rig.harness);
      const after = await findingKeys(rig.tools);

      console.log(`\n   Züge: ${steps.length} · danach anwendbar-aber-nicht-zielführend: ${leftover}`);
      for (const s of steps) console.log(`   ${s.n}. [${s.ruleId}] ${s.edit} · versprochen ${s.promised.toFixed(4)}`);
      printSnapshot('Lauf A — ENDE (loadGraph aus dem Store)', end);
      const promised = steps.reduce((s, x) => s + x.promised, 0);
      console.log(
        `   Projektion auf Zielprofil: realisiert ${along(start.r6, end.r6).toFixed(4)} · versprochen (Σ Schritt-Scores) ${promised.toFixed(4)}`,
      );
      printBalance(base, after);

      console.log(
        `   Dominierender Term (Chebyshev-Maximum): ${dominant ? `${dominant.ruleId} @ ${dominant.elementId}` : 'keiner'}`,
      );

      // CR-GC-435 war die Voraussetzung dafür, dass hier ÜBERHAUPT ein Zug möglich ist; CR-GC-488
      // mass die Reichweite 0 aus dem Grund "kein Zug senkt das Maximum", CR-GC-509/510 eine
      // Plateau-Kette aus je einem FLOW-Merge. CR-SM-309 (graphVersion 261) mass den
      // ARCHITEKTUR-Aktionsraum als leer: die einzigen anwendbaren Züge waren FLOW-Merges, und
      // seit IO-02 am Gate blockt, schlägt OP-MERGE nur noch echte Duplikate vor.
      //
      // CR-GC-543 (graphVersion 281) — NEU GEMESSEN, nachdem CR-GC-540 den Test rot machte:
      //
      //  1. Der Architektur-Aktionsraum ist WEITER leer. Was dazukam, ist keine Architektur-
      //     bewegung, sondern CR-HYGIENE: `CR-R01` an CR-GC-540 („nennt keinen Scope"), als
      //     Template-Edit `add-trace CR-GC-540 -> FUNC-encode`, score exakt 0,0000. Das ist die
      //     bekannte Folge davon, dass `aise dispatch prepare` schlanke CR-Knoten ohne
      //     Scope-Kante anlegt (ITEM-2026-202) — der Umfang ist zur Prepare-Zeit nicht bekannt.
      //     Deshalb prüft der Test jetzt die HERKUNFT des Übriggebliebenen, nicht seine Anzahl:
      //     ein CR-Knoten ohne Scope entsteht mehrmals pro Tag, eine Architekturbewegung nicht.
      //     Eine Reißleine, die täglich reißt, wird abgeschaltet.
      //  2. `dominant` ist nicht mehr null, und das ist ein FORTSCHRITT, kein Befund: CR-SM-309
      //     notierte, die übrigen Vorschläge trügen kein Verdict und damit kein `worstAt`, der
      //     Engpass stehe nur in `graph_metrics`. Jetzt trägt einer eins, und der Engpass ist
      //     hier direkt lesbar — dieselbe Stelle, die CR-GC-537 im Steuerungsraum mit 3,5 misst.
      //
      // CR-SM-347 (2026-09-19) — NEU GEMESSEN, nachdem das Release 10.7.0/1.7.0 den Test rot
      // machte. Dazugekommen ist EIN Vorschlag:
      //
      //     übrig: [R-02] FUNC-audit-stats · score 0.0000 · add-trace FUNC-audit-stats->REQ-prose-recovery
      //
      // Das ist KEINE Topologiebewegung: `steps` bleibt leer, `dominant` steht unverändert auf
      // R-04 @ MOD-kernel, der Score ist exakt 0,0000 — der Zug senkt das Chebyshev-Maximum
      // nicht. Es ist eine ANFORDERUNGSBINDUNG: eine FUNC ohne `satisfy` bekommt ihr REQ.
      // Möglich wurde sie, weil R-02 in jenem Release erstmals eine Vorlage bekam (CR-SM-342)
      // und ihren Kandidatenkreis am Meta-Modell filtert (CR-SM-346) — vorher bot die Regel
      // alle REQ an, und die Vorlage gab korrekt `null` zurück.
      //
      // Die Menge heißt deshalb nicht mehr „CR-Hygiene": sie führt die bekannten Klassen, die
      // KEINE Topologie bewegen. R-02 gehört dazu, weil es Bindung herstellt, nicht Struktur
      // verschiebt. Die Reißleine bleibt scharf — jede ANDERE Regel lässt den Test reißen.
      //
      // Wird das falsch — eine ARCHITEKTUR-Bewegung wird möglich, oder der Engpass wandert weg
      // von R-04 @ MOD-kernel —, MUSS dieser Test rot werden: der Befund ist dann veraltet.
      const OHNE_TOPOLOGIEWIRKUNG = new Set(['CR-R01', 'MS-03', 'CR-01', 'RD-01', 'RD-04', 'R-02', 'R-32']);
      // CR-GC-696D: R-32 dazu — die Vorlage legt einen Vertragstest an (add-node TEST + verify,
      // CR-SM-367). TEST liegt nicht in der Architekturebene; das ist Bindung wie R-02.
      //
      // CR-GC-696D: PLATEAU-UMHAENGEN. Seit CR-SM-356 schlaegt se-engine fuer BW-02/R-04 Zuege vor,
      // die ein Kind unter einen anderen compose-Elternteil bzw. eine FUNC in ein anderes Modul
      // haengen. Das IST Topologie — aber die hier uebrig gebliebenen senken das Maximum nicht
      // (`lowersMaximum` falsch, score < 1e-3). Sie stehen namentlich hier und nicht in der
      // Menge oben, weil sie Struktur bewegen: jeder ANDERE Regel-Zug auf dem Plateau reisst weiter.
      const PLATEAU_UMHAENGEN = new Set(['BW-02', 'R-04']);
      // CR-GC-573 (graphVersion 345) — NEU GEMESSEN, nachdem die Steuerungskanäle Knoten
      // wurden. Dazugekommen ist EIN Vorschlag, und diesmal einer MIT Topologiewirkung:
      //
      //     OP-MERGE @ FLOW-channel-gate-protocol · score 0.0000 · removesElements
      //     "FLOW-channel-gate-protocol und FLOW-channel-dimension-template tragen denselben
      //      Vertrag SCHEMA-steering-channel"
      //
      // Der Optimierer hat STRUKTURELL recht und SEMANTISCH unrecht, und beides ist wichtig:
      //
      //  - Strukturell: `mergeCandidates` gruppiert nach Vertrag UND Endpunkt-Signatur. Beide
      //    FLOWs laufen von `ACTOR-regelhalter` nach `FUNC-generation-step` und tragen
      //    `SCHEMA-steering-channel`. Im Graphen sind sie damit dasselbe — das ist die
      //    Definition eines Duplikats, und die Regel ist richtig.
      //  - Semantisch: sie unterscheiden sich im RANG (Anleitung gegen Vorschlag,
      //    `src/loop/channel-rank.ts`). Der Rang steht als Attribut `channelRank` am Knoten,
      //    aber Attribute gehen in die Kandidatenwahl nicht ein — sie ist eine reine
      //    Topologie-Frage. Ein Merge würde genau die Doppelung wiederherstellen, die
      //    CR-GC-573 aufgelöst hat.
      //
      // Deshalb NICHT angewandt, und das ist gemessen begründet, nicht Geschmack:
      // `verdict.steer.improvement` ist exakt 0,0000 — der Zug senkt das Chebyshev-Maximum
      // nicht. `steps` bleibt leer, der Architektur-Aktionsraum also weiter leer im Sinne
      // des Befundes oben. Der Zug entfernt nur einen Knoten.
      //
      // Der eigentliche Befund ist ein META-MODELL-Loch: der Rang eines Kanals ist keine
      // Kante und damit für die Kandidatenwahl unsichtbar (ITEM-2026-422). Bis das
      // entschieden ist, steht dieser EINE Kandidat hier namentlich — jeder ANDERE
      // OP-MERGE lässt den Test reißen.
      // CR-GC-874 (graphVersion 977) — NEU VERANKERT. Die Kanaele Gate-Protokoll, Dimensions-Vorlage und
      // Regel-Klausel sind aus dem Modell, seit der Regelhalter nur noch vorab lieferte (die Funktion liest
      // sie als Konstanten selbst). Das Paar, das der Optimierer zusammenlegen wollte, gibt es nicht mehr.
      // Gleiches Muster, neues Paar: `FLOW-channel-next-step` und `FLOW-channel-handoff` laufen beide von
      // `FUNC-graph-generate-tool` nach `FUNC-agent-loop` mit `SCHEMA-steering-channel` und unterscheiden sich
      // nur im Rang (Vorschlag gegen Regel-Klausel) und im Zeitpunkt (Antwort gegen Prompt) — Attribute,
      // die die Kandidatenwahl nicht liest (ITEM-2026-422). Gleiche Begruendung, nicht angewandt.
      //
      // Zweiter Eintrag, gleicher CR: `R-30 @ FUNC-import-code` schlaegt vor, den Skill se:import-code wieder
      // unter FCHAIN-model-import zu haengen. Abgelehnt: Entscheidung des Autors 2026-10-28 — der Agent und
      // die Skill-Funktionen sind Aufrufer, kein Glied der Kette; der Einsprung ist src/cli.ts main. Der Skill
      // hat bis zu einer eigenen Entscheidung keine Kette (R-30 bleibt als Warnung offen, siehe CR-GC-874).
      const GEMESSEN_ABGELEHNT = new Set(['OP-MERGE @ FLOW-channel-next-step', 'R-30 @ FUNC-import-code']);
      // CR-GC-696D (graphVersion 1 nach Reseed, contracts 10.12 Link-Modus, se-engine CR-SM-356) —
      // NEU GEMESSEN. Der Architektur-Aktionsraum ist NICHT mehr leer: zwei Zuege senken das
      // Chebyshev-Maximum, beide aus den neuen Umhaenge-Operatoren:
      //
      //     1. BW-02 @ FUNC-block-abfrage  FUNC-block-anleitung unter FUNC-block-abfrage umgehaengt
      //        (weg von FUNC-goal-steerer)                                  Steuerwert 3,751 -> 3,501
      //     2. CR-01 @ MOD-agent-surface   FUNC-list-elements von MOD-kernel nach MOD-agent-surface
      //                                                                     Steuerwert 3,501 -> 3,251
      //
      // Danach steht der Engpass auf R-04 @ MOD-kernel und nichts Anwendbares senkt ihn. Die
      // Befund-Bilanz ist 0/0, und entlang des Zielprofils realisiert die Kette -0,027: der
      // Autopilot entschaerft die schlimmste Stelle, dient dem deklarierten Profil (coherence,
      // modifiability) aber nicht — die beiden Masse ziehen hier auseinander (CR-GC-483:
      // Chebyshev steuert, ℝ⁶ berichtet). Der erste Zug verlegt eine Anleitung-FUNC in den
      // Abfrage-Block; ob das fachlich stimmt, entscheidet ein Mensch — der Spike wendet nur an.
      // CR-GC-768 (graphVersion 648, contracts 11.0 Link-Modus) — NEU GEMESSEN, nachdem 15 im Code
      // belegte Fluesse ins Modell kamen. Der Autopilot nennt jetzt EINEN Zug:
      //
      //     1. CR-01 @ MOD-agent-surface   FUNC-mutate von MOD-kernel nach MOD-agent-surface
      //                                                                     Steuerwert 4,001 -> 3,751
      //
      // Das ist fachlich falsch: das Gate gehoert in den Kern (verriegelte Abhaengigkeitsrichtung).
      // Der Zug entsteht, weil jeder Skill einen eigenen Fluss zum Gate traegt und der Operator nur
      // die Zahl der Vertraege an der Grenze senkt. Er steht hier als Messwert, nicht als Empfehlung;
      // der Befund am Vorschlagswerkzeug ist ITEM-2026-798.
      // CR-GC-773 (graphVersion 661) — NEU GEMESSEN, nachdem drei Helfer-Vertraege ins Modell kamen:
      // der Autopilot haengt jetzt einen zweiten, ebenso falschen Zug an — die Regelauswertung soll
      // dem Gate nach MOD-agent-surface folgen. Derselbe Befund, ein Schritt weiter.
      // CR-GC-776 (graphVersion 667) — NEU GEMESSEN, nachdem der Executor aus dem Modell fiel (85 Knoten):
      // jetzt drei Zuege, alle drei ziehen Kernfunktionen nach MOD-agent-surface. Weiter derselbe Befund.
      // CR-GC-778 (graphVersion 672) — NEU GEMESSEN, nachdem die Berichte zum Zug aus dem Gate wanderten:
      // wieder zwei Zuege statt drei.
      // CR-GC-774 (graphVersion 674) — NEU GEMESSEN, nachdem der Skill se-fmea die Kettenkennzahlen liest
      // (ein Fluss mehr von MOD-projections nach MOD-agent-surface): ein Zug statt zwei, weiter derselbe.
      // CR-GC-813 (graphVersion 761) — NEU GEMESSEN, nachdem die Agent-Ablaufsteuerung FUNC wurde und die
      // Schreibfluesse je Skill entfielen: der falsche Zug (Gate nach MOD-agent-surface, ITEM-2026-798) ist
      // weg. Der Autopilot nennt jetzt drei Block-Umhaengungen; ob sie fachlich stimmen, entscheidet ein Mensch.
      // CR-GC-814 (graphVersion 777) — NEU GEMESSEN, nachdem Recall, merge-branches und die Sackgassen nach dem Code
      // verdrahtet wurden: nur noch ein Zug, Abfrage nimmt Bedienung auf.
      // CR-GC-840 (graphVersion 839) — NEU GEMESSEN nach dem Modell-Audit CR-GC-832..839 (Fluesse ueber die
      // Werkzeuge, je Ausloeser eine Kette, jedes MCP-Werkzeug eine FUNC): weiter ein Zug, jetzt nimmt der Block
      // Bedienung graph_test_ingest auf. Fachlich falsch — ein Werkzeug ist ein Blatt, kein Block; der Operator
      // senkt nur die Vertraege an der Grenze. Messwert, keine Empfehlung (ITEM-2026-798).
      // CR-GC-849 (graphVersion 871) — NEU GEMESSEN, nachdem 34 Aufrufe zwischen verankerten FUNCs ihren Fluss
      // bekamen (Lesen, Aufbau, Schliessen): vier Zuege statt einem. Der Block Abfrage nimmt zusaetzlich
      // Ruestzeug, Optimierung und das Werkzeug graph_mutate auf. Weiter derselbe Befund (ITEM-2026-798).
      // CR-GC-851 (graphVersion 908) — NEU GEMESSEN, nachdem die Prueffunktion eingaengeNurAus mit ihren zwei
      // Fluessen (Snapshot hinein, Befund hinaus) unter Messwerk kam: zwei Vertraege mehr an der Grenze von
      // Messwerk und Grounding (Steuerwert am Start 7,502 -> 7,752). Drei Zuege statt vier; Bedienung wird
      // zweimal umgehaengt. Weiter derselbe Befund (ITEM-2026-798).
      // CR-GC-853 (graphVersion 928) — NEU GEMESSEN, nachdem der Kanal Fit-Advisory und der Fluss Zielprofil
      // an graph_mutate entfielen (zwei Vertraege weniger an der Grenze von Bedienung): vier Zuege statt drei.
      // Bedienung bleibt stehen und nimmt graph_test_ingest auf; Abfrage nimmt Ruestzeug, graph_mutate und
      // Optimierung auf. Weiter derselbe Befund (ITEM-2026-798).
      // CR-GC-896 (graphVersion 1022) — NEU GEMESSEN, nachdem crGroups mit zwei Fluessen zwischen MOD-loop und
      // MOD-projections und dem Vertrag SCHEMA-cr-groups ins Modell kam (Steuerwert am Start 7,752 -> 8,002):
      // drei Zuege statt vier. Abfrage nimmt Bedienung auf, Betrieb nimmt graph_readiness und audit_stats auf.
      // Weiter derselbe Befund — Werkzeuge sind Blaetter, kein Block (ITEM-2026-798).
      // CR-GC-909 (graphVersion 1112) — NEU GEMESSEN, nachdem das Verb graphcode render als FUNC unter Bedienung
      // kam, mit eigener Kette und zwei Vertraegen ueber die Grenze surface/projections (Steuerwert am Start
      // 8,002 -> 8,252): weiter drei Zuege. Abfrage nimmt Bedienung auf, Grounding nimmt Bedienung auf, Abfrage
      // nimmt Ruestzeug auf. Weiter derselbe Befund — Bloecke werden umgehaengt, keiner ist fachlich begruendet
      // (ITEM-2026-798).
      // CR-GC-951 (graphVersion 1231) — NEU GEMESSEN, nachdem der Verlauf-Bericht seinen Verbraucher
      // graph_readiness bekam (ein Vertrag mehr an der Grenze von Abfrage und Grounding, Steuerwert am Start
      // 8,252 -> 8,502): vier Zuege statt drei. Abfrage und Grounding nehmen Bedienung auf, Betrieb nimmt
      // graph_readiness und audit_stats auf. Weiter derselbe Befund (ITEM-2026-798).
      // CR-GC-918 (graphVersion 1247) — NEU GEMESSEN, nachdem jede Anforderung genau einen Erfueller bekam und die
      // Spuren verify:code/verify:full ihre gemeinsamen Funktionen Lauf beurteilen und Aenderung melden mit vier
      // Fluessen bekamen (Steuerwert am Start unveraendert 8,502): drei Zuege statt vier. Betrieb nimmt audit_stats
      // nicht mehr auf. Weiter derselbe Befund (ITEM-2026-798).
      // CR-GC-913 (graphVersion 1273) — NEU GEMESSEN, nachdem die Pruefungen grenzeNurMitSchema und
      // einAdapterJeAkteur wie eingaengeNurAus in die Modell-Spur kamen (drei Vertraege an der Grenze
      // dev-scripts/kernel-measure, CR-01, Steuerwert am Start 8,502 -> 9,002): dieselben drei Zuege, Grounding
      // nimmt Bedienung jetzt vor Betrieb graph_readiness auf. Weiter derselbe Befund (ITEM-2026-798).
      // CR-GC-962 (graphVersion 1318) — NEU GEMESSEN, nachdem das Verb graphcode vertragstest unter Bedienung und
      // sein Erzeuger unter Grounding kamen, mit zwei Vertraegen ueber die Grenze surface/projections (Steuerwert
      // am Start 9,252 -> 9,752): zwei Zuege statt drei. Betrieb nimmt graph_readiness nicht mehr auf. Weiter
      // derselbe Befund (ITEM-2026-798).
      // CR-GC-985 (graphVersion 1420) — NEU GEMESSEN, nachdem die Antwort von graph_mutate ihren eigenen Vertrag
      // SCHEMA-mutate-answer bekam (ein Vertrag mehr an der Grenze surface/agent-surface, CR-01 10 -> 11; vor dem CR
      // lief dieselbe Messung auf dem Stand davor mit zwei Zuegen): vier Zuege statt zwei. Bedienung nimmt
      // Test-Ingest auf, Abfrage nimmt Ruestzeug, Stand-Verlauf und serve-stdio auf. Weiter derselbe Befund —
      // Bloecke werden umgehaengt, keiner ist fachlich begruendet (ITEM-2026-798). Der Steuerwert am Start ist nicht neu notiert.
      // CR-GC-989 (graphVersion 1440, 2026-11-21) — NEU GEMESSEN, nachdem vier Fluesse von SCHEMA-cli-command auf ihren
      // eigenen Vertrag umgebunden wurden (Repo-Pfad, Sitzungsende, Aufruf ohne Daten) und der Sammelfluss
      // FLOW-cli-output in sechs Fluesse je Verb zerfiel: drei Zuege statt vier. serve-stdio wird nicht mehr
      // umgehaengt. Weiter derselbe Befund — Bloecke werden umgehaengt, keiner ist fachlich begruendet
      // (ITEM-2026-798). Der Steuerwert am Start ist nicht neu notiert.
      // CR-GC-1011 (graphVersion 1541, 2026-11-22) — NEU GEMESSEN, nachdem die Doppelfluesse FLOW-measurement-vector
      // und FLOW-action mit ihren zwei Vertraegen entfielen (BW-02 an FUNC-goal-steerer 8): dieselben drei Zuege,
      // Abfrage nimmt Ruestzeug jetzt vor Bedienung Test-Ingest auf. Weiter derselbe Befund (ITEM-2026-798).
      // CR-GC-1014 (graphVersion 1556, 2026-11-23) — NEU GEMESSEN, nachdem der Sammelfluss FLOW-query-request-agent
      // sechs Werkzeuge an eigene Fluesse mit eigenem Eingabevertrag abgab (Steuerwert am Start 9,50 -> 11,00):
      // fuenf Zuege statt drei. Abfrage nimmt agent-loop, Ruestzeug, Host-Sitzung und graph_mutate auf, Test-Ingest
      // wandert nach agent-surface. Weiter derselbe Befund (ITEM-2026-798).
      // CR-GC-1015 (graphVersion 1561) — NEU GEMESSEN, nachdem die sechs Lesewerkzeuge eigene Fluesse mit eigenem
      // Eingabevertrag bekamen (Steuerwert am Start 11,00 -> 12,50): vier Zuege statt fuenf, graph_mutate wird
      // nicht mehr umgehaengt. Weiter derselbe Befund (ITEM-2026-798).
      // CR-GC-1016 (graphVersion 1566) — NEU GEMESSEN, nachdem export, metrics, suggest und generate eigene
      // Eingabevertraege bekamen und der Socket-Fluss FLOW-dashboard-tool-call in drei Fluesse zerfiel (Steuerwert
      // am Start 12,50 -> 13,00): vier Zuege, Host-Sitzung vor Ruestzeug; statt Test-Ingest wandert read-tools nach
      // agent-surface. Weiter derselbe Befund (ITEM-2026-798).
      // CR-GC-1017 (graphVersion 1571) — NEU GEMESSEN, nachdem reseed, audit_trail und audit_stats eigene
      // Eingabevertraege bekamen und der Sammelfluss FLOW-query-request-agent entfiel (Steuerwert am Start
      // 13,00 -> 13,50): neun Zuege statt vier, dieselben vier vorn. Weiter derselbe Befund — Bloecke und
      // Werkzeuge werden umgehaengt, keiner ist fachlich begruendet (ITEM-2026-798).
      // CR-GC-1018 (graphVersion 1576) — NEU GEMESSEN, nachdem die internen Aufrufe an ihre echten Vertraege
      // gingen (HarnessConfig, Auftrag an ownKuzu, Verlaufsauftrag, Harness-Griff; Steuerwert am Start 13,50 -> 14,00):
      // sechs Zuege statt neun, dieselben vier vorn, dann goal-steerer und graph_mutate. Weiter derselbe Befund
      // (ITEM-2026-798).
      expect(steps.map((s) => s.edit), 'die Zuege am Engpass haben sich geaendert — bitte neu messen').toEqual([
        'FUNC-block-abfrage -compose-> FUNC-agent-loop',
        'FUNC-block-abfrage -compose-> FUNC-block-host-sitzung (retire FUNC-block-host-sitzung)',
        'FUNC-block-abfrage -compose-> FUNC-block-ruestzeug (retire FUNC-block-ruestzeug)',
        'FUNC-read-tools -allocate-> MOD-agent-surface (retire MOD-surface)',
        'FUNC-block-abfrage -compose-> FUNC-goal-steerer',
        'FUNC-block-abfrage -compose-> FUNC-graph-mutate-tool (retire FUNC-graph-mutate-tool)',
      ]);
      expect(
        rest
          .filter((s) => !OHNE_TOPOLOGIEWIRKUNG.has(s.ruleId) && !PLATEAU_UMHAENGEN.has(s.ruleId))
          .map((s) => `${s.ruleId} @ ${s.elementId}`)
          .filter((k) => !GEMESSEN_ABGELEHNT.has(k)),
        'ein anwendbarer Zug AUSSERHALB der bekannten bindungs-/hygienischen Klassen liegt auf dem Tisch — das waere eine Architekturbewegung, bitte neu messen',
      ).toEqual([]);
      // Die Ausnahme oben gilt NUR, solange der Zug nichts verspricht. Sobald er das
      // Maximum senkt, ist er eine Architekturbewegung und gehört gemessen, nicht geduldet.
      for (const s of rest.filter((x) => GEMESSEN_ABGELEHNT.has(`${x.ruleId} @ ${x.elementId}`))) {
        expect(
          s.verdict?.steer?.improvement ?? 0,
          `${s.ruleId} @ ${s.elementId} verspricht jetzt etwas — die Duldung oben ist veraltet`,
        ).toBe(0);
      }
      // CR-GC-573 (graphVersion 345): der Engpass ist GEWANDERT, und zwar durch diesen Zug.
      // Die Steuerungskanäle brachten EINEN neuen Vertrag (`SCHEMA-steering-channel`) über
      // die Whitebox-Grenze von „Grounding" — dessen Kind `FUNC-block-abfrage` enthält
      // `FUNC-read-tools` und `FUNC-authoring-guide`, die ihn tragen. Gemessen:
      //
      //     vorher: R-04 @ MOD-kernel   18 Verträge, Schwelle 4 → Überschuss 3,50
      //     jetzt:  BW-02 @ FUNC-block-grounding  19 Verträge, Schwelle 4 → Überschuss 3,75
      //
      // MOD-kernel steht unverändert bei 3,50 — es wurde nicht besser, es wurde überholt.
      // Das ist kein Defekt, sondern die Sichtbarkeit des Befundes aus CR-GC-573: der
      // Rundenprompt HAT viele Schreiber. Vorher war das wahr und unsichtbar.
      //
      // CR-GC-696D: `dominant` ist der Engpass NACH der Kette (letzter graph_suggest-Aufruf). Am Start
      // steht er weiter bei BW-02 (Steuerwert 3,751); die zwei Zuege oben tragen ihn auf
      // R-04 @ MOD-kernel (3,251) — dort, wo er vor CR-GC-573 schon stand.
      // CR-GC-814 (graphVersion 777) — NEU GEMESSEN: die Agent-Ablaufsteuerung ist FUNC (CR-GC-813), ihre Vertraege
      // zaehlen an den Blockgrenzen, und CR-GC-814 brachte belegte Fluesse dazu. BW-02 @ Grounding (25 Vertraege)
      // ist jetzt der Engpass, und der eine verbleibende Zug senkt ihn nicht.
      // CR-GC-825 (graphVersion 803) — NEU GEMESSEN: `decode` liegt in MOD-kernel; dessen Grenze traegt jetzt
      // 23 Vertraege (SCHEMA-format-e kam dazu), Ueberschuss 4,75. Nach dem einen Zug an FUNC-block-abfrage
      // (Steuerwert 5,752 → 4,752) steht R-04 @ MOD-kernel vorn — es ist wieder dort, wo er vor CR-GC-573 stand.
      // CR-GC-840 (graphVersion 840) — NEU GEMESSEN nach dem Modell-Audit CR-GC-832..839: jedes MCP-Werkzeug ist
      // eine FUNC mit eigenem Anfrage- und Antwortfluss; die Grenze von Grounding traegt 30 Vertraege, und der eine
      // Zug an Bedienung senkt sie nicht. BW-02 @ Grounding ist wieder der Engpass, wie nach CR-GC-814.
      // CR-GC-851 (graphVersion 908) — NEU GEMESSEN: nach dem dritten Zug steht BW-02 @ FUNC-block-abfrage vorn;
      // Abfrage hat Bedienung und Ruestzeug aufgenommen und traegt deren Vertraege an ihrer Grenze.
      // CR-GC-853 (graphVersion 928) — NEU GEMESSEN: Bedienung bleibt stehen, nach den vier Zuegen steht
      // BW-02 @ FUNC-block-grounding wieder vorn, wie nach CR-GC-840.
      // CR-GC-896 (graphVersion 1022) — NEU GEMESSEN: Abfrage nimmt Bedienung auf und traegt deren Vertraege;
      // nach den drei Zuegen steht BW-02 @ FUNC-block-abfrage vorn, wie nach CR-GC-851.
      // CR-GC-951 (graphVersion 1231) — NEU GEMESSEN: nach den vier Zuegen steht BW-02 @ FUNC-block-grounding vorn.
      // CR-GC-918 (graphVersion 1247) — NEU GEMESSEN: nach den drei Zuegen steht R-04 @ MOD-projections vorn. Die
      // Spuren in MOD-dev-scripts rufen laufUrteil aus MOD-projections; die Vertraege SCHEMA-vitest-lauf und
      // SCHEMA-lauf-urteil kamen an die Grenze von projections (27 -> 29).
      // CR-GC-913 (graphVersion 1273) — NEU GEMESSEN: nach den drei Zuegen steht BW-02 @ FUNC-block-grounding
      // vorn, wie nach CR-GC-951. Die zwei neuen Befund-Vertraege an der Grenze dev-scripts/kernel-measure heben
      // den Steuerwert am Start (8,502 -> 9,002) und ordnen die Zuege neu.
      // CR-GC-962 (graphVersion 1318) — NEU GEMESSEN: nach den zwei Zuegen steht R-04 @ MOD-projections vorn, wie
      // nach CR-GC-918. Die Vertraege SCHEMA-vertragstest-satz und SCHEMA-vertragstest-bericht kamen an die Grenze
      // von projections (30 -> 32).
      // CR-GC-985 (graphVersion 1420) — NEU GEMESSEN: nach den vier Zuegen steht BW-02 @ FUNC-block-grounding vorn,
      // wie nach CR-GC-913. Der Vertrag SCHEMA-mutate-answer kam an die Grenzen von surface und agent-surface.
      // CR-GC-1014 (graphVersion 1556) — NEU GEMESSEN: nach den fuenf Zuegen steht R-04 @ MOD-projections vorn, wie
      // nach CR-GC-962. Sechs Eingabevertraege der Werkzeuge kamen an die Grenze von projections (32 -> 38).
      // CR-GC-1015 (graphVersion 1561) — NEU GEMESSEN: nach den vier Zuegen steht BW-02 @ FUNC-block-grounding
      // vorn, wie nach CR-GC-985. Sechs Eingabevertraege der Lesewerkzeuge kamen an die Grenze von Grounding (48 -> 54).
      // CR-GC-1017 (graphVersion 1571) — NEU GEMESSEN: nach den neun Zuegen steht R-04 @ MOD-agent-surface vorn.
      // Die Zuege haengen read-tools und deduce-tests nach agent-surface; deren Eingabevertraege liegen dann an
      // dessen Grenze.
      // CR-GC-1018 (graphVersion 1576) — NEU GEMESSEN: nach den sechs Zuegen steht R-04 @ MOD-surface vorn. Die
      // Vertraege HarnessConfig und Auftrag an ownKuzu kamen an die Grenze surface/kernel (44 -> 45).
      expect(dominant, 'der Engpass nach der Kette ist nicht mehr R-04 @ MOD-surface — bitte neu messen').toEqual({
        ruleId: 'R-04',
        elementId: 'MOD-surface',
      });
      // Trockenübung: die Vorlage ist nachweislich unverändert.
      expect(sha256(REPO_GRAPH)).toBe(ssot);
    } finally {
      await dropRig(rig);
    }
  }, 900_000);

  // -------------------------------------------------------------------------
  // -------------------------------------------------------------------------
  // Lauf B — der 8er-Handschnitt: ZURUECKGEBAUT mit CR-GC-446.
  //
  // Lauf B simulierte den 8er-Zielschnitt auf dem damaligen 17-MOD-SSOT. Sein
  // Subjekt existiert nicht mehr: CR-GC-445 hat die FLOW-/SCHEMA-Haelfte am
  // echten Modell gefahren (und sechs der sechs SCHEMA-Merges nach fachlicher
  // Pruefung ABGELEHNT), CR-GC-446 hat den Modulschnitt am echten Modell
  // vollzogen — auf FUENF Module, nicht acht. MOD-harness/-docs/-skills/-hooks/
  // -conformance/-element-slice/-completeness/-host-bridge und die sieben
  // FLOW-Quellen gibt es im SSOT nicht mehr; der Nachbau haette nur noch
  // Namenskollisionen mit den heutigen Modulen (MOD-agent-surface) gemessen.
  //
  // Die Zahl, die Lauf B liefern sollte (Obergrenze des Umhaengens), liegt in
  // CR-GC-436 Nachtrag 2 und ist durch CR-GC-446 am produktiven Modell abgeloest:
  // Kohaesion 9,7 % -> 17,2 %, Modul-Paare 79 -> 10, 0-Kohaesions-Module 3 -> 0.
  // Ein zweiter, simulierter Schnitt neben dem echten waere genau der parallele
  // Pfad, den CLAUDE.md verbietet. Lauf A (Reichweite des Autopiloten) bleibt —
  // er misst den Vorschlagspfad, nicht eine Partition.
  // -------------------------------------------------------------------------

});
