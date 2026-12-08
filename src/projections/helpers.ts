/**
 * views/helpers.ts — deterministic graph-projection helpers for the Markdown views
 * (MOD-docs / FUNC-render-views, split out of exporter-views.ts by CR-GC-260).
 *
 * DETERMINISM (the core requirement): nodes/edges are iterated in a STABLE order
 * sorted by uid (and, for traces, by source/type/target). No `Date`, no
 * `Math.random`, no unordered Map/Set iteration reaches the output — every Map is
 * read back through a sorted key list. Same graph → byte-identical bytes.
 *
 * The lower-level primitives (generatedHeader / byUid / cell) stay in exporter.ts —
 * one renderer, no parallel paths. These are the graph-shaped ones every view needs.
 *
 * @author andreas@siglochconsulting
 */
import type { Graph, GraphNode } from '@sigloch/graph-api-core';
import { readReqRole, type ReqRole } from '@sigloch/contracts/se';
import { byUid } from './exporter.js';
import type { TestLevel, ReqEbene } from './aspice.js';

export function nodesOfType(graph: Graph, type: string): GraphNode[] {
  return graph.nodes.filter((n) => n.type === type).sort(byUid);
}

/** uid → node lookup (for name/attr resolution). */
export function nodeIndex(graph: Graph): Map<string, GraphNode> {
  const m = new Map<string, GraphNode>();
  for (const n of graph.nodes) m.set(n.uid, n);
  return m;
}

/**
 * Index `edgeType` edges as source → sorted targets[] and target → sorted
 * sources[]. Values are sorted, so any later iteration over them is stable.
 */
export function adjacency(graph: Graph, edgeType: string): {
  fwd: Map<string, string[]>; // source → targets
  rev: Map<string, string[]>; // target → sources
} {
  const fwd = new Map<string, string[]>();
  const rev = new Map<string, string[]>();
  const push = (m: Map<string, string[]>, k: string, v: string): void => {
    const arr = m.get(k);
    if (arr) arr.push(v);
    else m.set(k, [v]);
  };
  for (const e of graph.edges) {
    if (e.edgeType !== edgeType) continue;
    push(fwd, e.sourceId, e.targetId);
    push(rev, e.targetId, e.sourceId);
  }
  for (const arr of fwd.values()) arr.sort((a, b) => a.localeCompare(b));
  for (const arr of rev.values()) arr.sort((a, b) => a.localeCompare(b));
  return { fwd, rev };
}

/** REQ.kinds → string[]; tolerant of missing / non-array. */
export function reqKinds(n: GraphNode): string[] {
  const k = n.attributes['kinds'];
  return Array.isArray(k) ? k.map(String) : [];
}

/**
 * REQ.attributes.role → die FMEA-Rolle (CR-GC-673) — ueber `readReqRole`, den EINEN Leser
 * (CR-SM-365). Fehlend oder ungueltig heisst: keine Rolle. `risk`/`mitigation` sind seit
 * CR-SM-366 keine kinds-Werte mehr; ein Alt-REQ mit `kinds ["risk"]` hat keine Rolle, bis die
 * Migration sie setzt.
 */
export function reqRole(n: GraphNode): ReqRole | undefined {
  const r = readReqRole(n.attributes);
  return r.state === 'bound' ? r.value : undefined;
}

/**
 * TEST level from nested testRefs[].level, falling back to a top-level `level` attr.
 * Descriptive test-inventory metadata only (CR-GC-240) — the pyramid classification
 * in renderTestConcept uses levelsOfTest() (graph position), not this attribute.
 */
export function testLevel(n: GraphNode): string {
  // CR-GC-338: `level` aus dem ERSTEN Eintrag, der eines traegt — die Eintraege einer
  // Abnahme koennen verschiedene Runner haben, aber die Ebene ist eine Aussage ueber die
  // Abnahme, nicht ueber die Datei.
  const refs = Array.isArray(n.attributes['testRefs']) ? (n.attributes['testRefs'] as { level?: unknown }[]) : [];
  const ref = refs.find((r) => r && typeof r.level === 'string');
  if (ref && typeof ref === 'object' && typeof ref.level === 'string') return ref.level;
  const top = n.attributes['level'];
  return typeof top === 'string' ? top : '';
}

/** The verification level of a test — its keys and process names live in aspice.ts. */
export type { TestLevel };

/**
 * Verification level(s) of a TEST, derived from the graph POSITION of the REQ(s) it verifies
 * (CR-GC-240; named after the norm since CR-GC-762). The level says WHAT is verified, not how the
 * test is written — Automotive SPICE orders verification by the left side of the V:
 *
 *   REQ composed or satisfied by the SYS → system
 *   REQ composed by a UC         → requirements
 *   REQ satisfied by an FCHAIN   → integration
 *   SCHEMA (the contract of a flow) → interface: a test on a schema verifies an interface
 *                                   between elements
 *   REQ satisfied by a MOD       → component
 *   REQ satisfied by a FUNC      → unit
 *
 * The keys and their process names are the table in aspice.ts. Validation is counted per UC in
 * renderTestConcept: a REQ the UC composes and the SYS carries.
 * A test inherits every level of every REQ it verifies (multi-assignment allowed).
 */
export function levelsOfTest(
  t: GraphNode,
  idx: Map<string, GraphNode>,
  verify: { fwd: Map<string, string[]> },
  compose: { rev: Map<string, string[]> },
  satisfy: { rev: Map<string, string[]> },
): Set<TestLevel> {
  const levels = new Set<TestLevel>();
  for (const reqUid of verify.fwd.get(t.uid) ?? []) {
    // `verify` zeigt auf REQ oder SCHEMA (R-32): der Test am Schema prueft eine Schnittstelle.
    if (idx.get(reqUid)?.type === 'SCHEMA') levels.add('interface');
    for (const parent of compose.rev.get(reqUid) ?? []) {
      const type = idx.get(parent)?.type;
      if (type === 'SYS') levels.add('system');
      else if (type === 'UC') levels.add('requirements');
    }
    for (const satisfier of satisfy.rev.get(reqUid) ?? []) {
      const st = idx.get(satisfier)?.type;
      if (st === 'SYS') levels.add('system'); // RD-01: SYS traegt eine REQ auch per satisfy (CR-GC-893)
      else if (st === 'FUNC') levels.add('unit');
      else if (st === 'MOD') levels.add('component');
      else if (st === 'FCHAIN') levels.add('integration');
    }
  }
  return levels;
}

/**
 * Die Ebene einer REQ folgt nur aus `compose` (CR-GC-921), nie aus `satisfy`:
 * Elternteil SYS gibt `stakeholder`; sonst Elternteil UC gibt `system`; sonst ein Elternteil REQ,
 * dessen compose-Kette ueber REQ eine REQ mit Elternteil SYS oder UC erreicht, gibt `software`;
 * sonst `ohne-herkunft` (auch: nur MS als Elternteil, kein compose, Kette ohne SYS/UC am Ende).
 * Bei mehreren Eltern gewinnt die oberste Ebene. Andere Typen als Elternteil zaehlen nicht.
 * `hardware` kann diese Funktion nicht liefern: am MOD gibt es kein Merkmal fuer Hardware.
 * Das `seen`-Set schuetzt vor compose-Zyklen zwischen REQ.
 */
export function reqEbene(
  reqUid: string,
  idx: Map<string, GraphNode>,
  compose: { rev: Map<string, string[]> },
): ReqEbene | 'ohne-herkunft' {
  const typen = (uid: string): string[] => (compose.rev.get(uid) ?? []).map((p) => idx.get(p)?.type ?? '');
  const hatUrsprung = (uid: string, seen: Set<string>): boolean => {
    if (seen.has(uid)) return false;
    seen.add(uid);
    return (compose.rev.get(uid) ?? []).some((p) => {
      const type = idx.get(p)?.type;
      return type === 'SYS' || type === 'UC' || (type === 'REQ' && hatUrsprung(p, seen));
    });
  };
  const eltern = typen(reqUid);
  if (eltern.includes('SYS')) return 'stakeholder';
  if (eltern.includes('UC')) return 'system';
  const seen = new Set<string>([reqUid]);
  const ueberREQ = (compose.rev.get(reqUid) ?? []).some((p) => idx.get(p)?.type === 'REQ' && hatUrsprung(p, seen));
  return ueberREQ ? 'software' : 'ohne-herkunft';
}

/** One FUNC↔FUNC interface and the tests that actually cover it (CR-GC-317). */
export interface RolledUpConnection {
  /** Producer FUNC uid. */
  from: string;
  /** Consumer FUNC uid. */
  to: string;
  /** The FLOW they exchange. */
  via: string;
  /** FCHAINs declaring this pair as one integration scope. */
  chains: string[];
  /** TEST uids covering the connection through the full chain. */
  tests: string[];
}

/**
 * Every FUNC→FLOW→FUNC connection with the TESTs that cover it, rolled up over the
 * four-hop chain `TEST -verify-> REQ <-satisfy- FCHAIN -compose-> FUNC` (CR-GC-317).
 *
 * That walk is what an assessor otherwise does by hand to answer "which test covers this
 * interface?". GVE already renders such hidden links rolled up; the deterministic views
 * did not.
 *
 * Only pairs sharing an FCHAIN are reported. Co-adjacency at a shared FLOW is not a
 * declared interface — deriving connections from it manufactures P·C pairs per hub FLOW
 * and taxes reuse (the R-21 defect, CR-GC-315). The FCHAIN is the declared scope.
 *
 * Deterministic: results sorted by (from, to, via), uid lists sorted within.
 */
export function rolledUpCoverage(
  graph: Graph,
  idx: Map<string, GraphNode>,
  io: { fwd: Map<string, string[]>; rev: Map<string, string[]> },
  compose: { fwd: Map<string, string[]>; rev: Map<string, string[]> },
  satisfy: { fwd: Map<string, string[]>; rev: Map<string, string[]> },
  verify: { rev: Map<string, string[]> },
): RolledUpConnection[] {
  const isFunc = (uid: string): boolean => idx.get(uid)?.type === 'FUNC';
  // FCHAIN → its FUNCs, and the reverse lookup a pair needs.
  const chainFuncs = new Map<string, Set<string>>();
  for (const n of graph.nodes) {
    if (n.type !== 'FCHAIN') continue;
    chainFuncs.set(n.uid, new Set((compose.fwd.get(n.uid) ?? []).filter(isFunc)));
  }

  const out: RolledUpConnection[] = [];
  for (const n of graph.nodes) {
    if (n.type !== 'FLOW') continue;
    const producers = (io.rev.get(n.uid) ?? []).filter(isFunc);
    const consumers = (io.fwd.get(n.uid) ?? []).filter(isFunc);
    for (const from of producers) {
      for (const to of consumers) {
        if (from === to) continue;
        const chains = [...chainFuncs.entries()]
          .filter(([, funcs]) => funcs.has(from) && funcs.has(to))
          .map(([uid]) => uid)
          .sort((a, b) => a.localeCompare(b));
        if (chains.length === 0) continue;
        const tests = new Set<string>();
        for (const chain of chains) {
          for (const reqUid of satisfy.fwd.get(chain) ?? []) {
            for (const t of verify.rev.get(reqUid) ?? []) tests.add(t);
          }
        }
        out.push({
          from,
          to,
          via: n.uid,
          chains,
          tests: [...tests].sort((a, b) => a.localeCompare(b)),
        });
      }
    }
  }
  return out.sort(
    (a, b) => a.from.localeCompare(b.from) || a.to.localeCompare(b.to) || a.via.localeCompare(b.via),
  );
}

/** Recorded outcome of a TEST run, or '' when none was recorded (VR-01). */
export function testResult(n: GraphNode): string {
  // CR-SM-231b / CR-GC-338: das Ergebnis haengt PRO `testRefs`-Eintrag, nicht am Knoten.
  // Aggregation streng: **jeder** Eintrag muss `passed` sein. Sonst gilt das schlechteste
  // vorliegende Ergebnis; fehlt eines, ist die Abnahme leer — nicht gelaufen ist nicht gruen.
  const refs = Array.isArray(n.attributes['testRefs'])
    ? (n.attributes['testRefs'] as Array<{ result?: unknown }>)
    : [];
  if (refs.length === 0) return '';
  const results = refs.map((r) => (typeof r?.result === 'string' ? r.result : undefined));
  if (results.some((r) => r === undefined)) return '';
  for (const worst of ['failed', 'skipped', 'pending']) {
    if (results.includes(worst)) return worst;
  }
  return 'passed';
}

export function status(n: GraphNode): string {
  return String(n.attributes['status'] ?? '');
}

/** A code-spanned uid, or `—` when absent. */
export function ref(uid: string | undefined): string {
  return uid ? `\`${uid}\`` : '—';
}

/** Join a sorted uid list as code spans, or `—`. */
export function refList(uids: string[] | undefined): string {
  if (!uids || uids.length === 0) return '—';
  return uids.map((u) => `\`${u}\``).join(' · ');
}
/**
 * Deterministic topological order of milestones by the depends-on relation
 * (dependency before dependent). Ties and cycles fall back to uid order. Pure.
 */
export function topoOrderMilestones(graph: Graph, milestones: GraphNode[]): GraphNode[] {
  const ids = new Set(milestones.map((m) => m.uid));
  // depends-on: source depends-on target → target must come first.
  const deps = new Map<string, Set<string>>(); // node → its prerequisites
  for (const m of milestones) deps.set(m.uid, new Set());
  for (const e of graph.edges) {
    if (e.attributes['label'] !== 'depends-on') continue;
    if (!ids.has(e.sourceId) || !ids.has(e.targetId)) continue;
    deps.get(e.sourceId)!.add(e.targetId);
  }
  const remaining = milestones.map((m) => m.uid).sort((a, b) => a.localeCompare(b));
  const placed = new Set<string>();
  const order: string[] = [];
  // Kahn-style with uid tiebreak; bounded by node count to avoid infinite loop on a cycle.
  for (let guard = 0; guard < milestones.length && remaining.length > placed.size; guard++) {
    let progressed = false;
    for (const uid of remaining) {
      if (placed.has(uid)) continue;
      const prereqs = deps.get(uid)!;
      if ([...prereqs].every((p) => placed.has(p) || !ids.has(p))) {
        order.push(uid);
        placed.add(uid);
        progressed = true;
      }
    }
    if (!progressed) break; // cycle — emit the rest in uid order below.
  }
  for (const uid of remaining) if (!placed.has(uid)) order.push(uid);
  const idx = nodeIndex(graph);
  return order.map((uid) => idx.get(uid)!).filter(Boolean);
}

