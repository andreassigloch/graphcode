/**
 * FUNC-resolve-tests-from-code — the code→REQ→TEST resolution, as a pure function
 * over a loaded graph (CR-GC-381, extracted from `harness.testImpact`, CR-GC-204).
 *
 * A code changeset (MOD/FUNC) cannot reach its TESTs through plain incoming impact:
 * the chain is `TEST -verify-> REQ <-satisfy- FUNC -allocate-> MOD`, which turns
 * direction TWICE. So from a changed code node we walk the realization traces
 * DIRECTIONALLY to the spec nodes it fulfils, then collect the TESTs verifying them:
 *   - `satisfy` (out) : a MOD/FUNC/FCHAIN → the REQ/UC it fulfils   → a spec anchor
 *   - `allocate` (in) : a MOD ← the FUNC allocated to it            → expand the function
 *   - `verify`  (in)  : a spec ← the TEST that verifies it          → an impacted test
 * A REQ changeset degenerates to `verify`-dependents only.
 *
 * The contract path (CR-GC-521, meta-model 5.1 `TEST -verify-> SCHEMA`): a changed FUNC
 * also breaks the contracts it parses or produces, and those have their own TESTs:
 *   - `io` (both)     : a FUNC ↔ the FLOWs it produces or consumes  → a contract anchor
 *   - `relation` (out): a FLOW → its SCHEMA                          → the contract
 *   - `verify`  (in)  : the SCHEMA ← the contract TEST               → an impacted test
 * The walk stops at the FLOW: it never crosses `FLOW -io-> FUNC` into the OTHER end of
 * the transfer, otherwise every selection would be the transitive closure of the graph.
 *
 * Why pure and why here: two consumers need the SAME semantics — the MCP tool
 * `graph_tests` (over the live Kuzu store) and the measurement instrument
 * `scripts/test-selection-audit.mjs` (over the committed snapshot, no second DB
 * handle). A second hand-written traversal in the script would be a parallel path
 * that drifts silently; this module is the single source of the edge semantics.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { GraphSchema, type Graph, type GraphNode, type GraphEdge } from '@sigloch/graph-api-core';
import { TestRefsSchema } from '@sigloch/contracts/se';

/**
 * SCHEMA-impacted-tests — the contract of `impactedTests()` as it crosses the
 * module boundary into `harness.testImpact()` (FLOW-impacted-tests).
 *
 * `nodes`/`edges` stay `unknown`-shaped on purpose: they are `GraphNode`/`GraphEdge`
 * of `@sigloch/graph-api-core`, whose own contract lives there — re-declaring their
 * fields here would fork a foreign schema (a parallel path). What this schema owns
 * is THIS module's addition: that a resolution run always separates out `anchors`
 * and `testIds`, and that both are uid lists.
 */
/**
 * Aufrufvertrag von `impactedTests` (CR-GC-1025): der ganze geladene Graph, die geaenderten Knoten und die
 * Tiefe. `depth` ist eine Untergrenze von 4 Schritten (siehe `impactedTests`).
 */
export const TestImpactAnfrageSchema = z.strictObject({
  graph: GraphSchema,
  changeSet: z.array(z.string()),
  depth: z.number().int().min(0).default(4),
});
/** Der Graph kommt als `Graph`, gerechnet wird auf ihm. */
export type TestImpactAnfrage = Omit<z.input<typeof TestImpactAnfrageSchema>, 'graph'> & { graph: Graph };

export const TestImpactResultSchema = z.object({
  nodes: z.array(z.unknown()),
  edges: z.array(z.unknown()),
  /** The realization closure: changeset ∪ the spec nodes it fulfils. */
  anchors: z.array(z.string()),
  /** The impacted TEST nodes (uids) — the selective test set. */
  testIds: z.array(z.string()),
});

/** Result of a resolution run: the directed subgraph plus the ids it separated out. */
export interface TestImpactResult extends Graph {
  /** The realization closure: changeset ∪ the spec nodes it fulfils. */
  anchors: string[];
  /** The impacted TEST nodes (uids) — the selective test set. */
  testIds: string[];
}

/**
 * Werkzeug eines Tests, den ein Mensch durchfuehrt (CR-GC-964, CR-GC-961 F3d): seine Datei ist
 * eine Testbeschreibung, kein Testcode. Kein Runner faehrt sie; die Auswahl nennt sie als
 * „von Hand faellig", und das Ergebnis kommt ueber `graph_test_ingest` mit diesem Werkzeug.
 */
export const MANUELL = 'manuell';

/** SCHEMA-manuell-werkzeug: der Werkzeugname, unter dem eine Testbindung von Hand fällig ist (CR-GC-964). */
export const ManuellWerkzeugSchema = z.literal(MANUELL);

export function manuellWerkzeug(): z.infer<typeof ManuellWerkzeugSchema> {
  return ManuellWerkzeugSchema.parse(MANUELL);
}

/**
 * SCHEMA-test-selection — the contract of the `graph_tests` answer
 * (FLOW-test-selection): the minimal selective run command, the resolved TESTs
 * with their runnable bindings, the coverage counters, and what stayed unresolved.
 *
 * Declared here and not in the tool file because this module is the single source
 * of the selection semantics; the tool renders it, it does not define it.
 */
export const TestSelectionSchema = z.object({
  /** `vitest run <only-affected-files>` — never the full suite. */
  command: z.string(),
  tests: z.array(z.object({ id: z.string(), name: z.string(), testRefs: TestRefsSchema })),
  coverage: z.object({
    changeSet: z.array(z.string()),
    impactedNodes: z.number().int().nonnegative(),
    impactedTests: z.number().int().nonnegative(),
    resolved: z.number().int().nonnegative(),
    files: z.array(z.string()),
  }),
  /** TESTs without a resolvable `testRefs` — reported, never silently dropped. */
  unresolved: z.array(z.object({ id: z.string(), name: z.string(), reason: z.string() })),
  /** Bindings with tool `manuell`: due by hand, never part of `command` (CR-GC-964). */
  manuell: z.array(z.object({ id: z.string(), name: z.string(), file: z.string() })),
});

/** The `graph_tests` answer shape, derived from its schema — no second declaration. */
export type TestSelection = z.infer<typeof TestSelectionSchema>;

/**
 * SCHEMA-code-lane-plan — the contract of the LOCAL code lane's plan (FLOW-code-lane-plan,
 * CR-GC-541): which lane was chosen for a changeset, which files it runs, the command, and
 * how far the answer reaches (binding ratio, impacted TESTs without a run address).
 *
 * Declared here beside the other two selection contracts, and for the same reason: this
 * module is the single source of the selection semantics. It crosses a real boundary —
 * `scripts/verify-code.mjs` and the pre-commit hook read the plan out of `dist/` without
 * any type check, so a shape-foreign answer would only surface as a wrong or empty run.
 */
export const CodeLanePlanSchema = z.object({
  /** CODE = derived set · VOLL = fallback · KEINE = no source file in the changeset. */
  lane: z.enum(['CODE', 'VOLL', 'KEINE']),
  files: z.array(z.string()),
  /** `null` exactly when there is nothing to run — never a command without files. */
  command: z.string().nullable(),
  reason: z.string(),
  /** The reach of the selection: changed source files with a node ÷ changed source files. */
  binding: z.object({ sources: z.number().int().nonnegative(), bound: z.number().int().nonnegative() }),
  /** Impacted TESTs without a run address — named, never silently dropped. */
  unresolvedTests: z.array(z.string()),
  /** Impacted TESTs due by hand (tool `manuell`) — named, the lane does not run them (CR-GC-964). */
  manuell: z.array(z.string()),
  /** The report, line by line — binding ratio and unresolved TESTs included. */
  lines: z.array(z.string()),
});

/** The plan `planCodeLane()` hands to the runner, derived from its schema. */
export type CodeLanePlan = z.infer<typeof CodeLanePlanSchema>;

/**
 * code/spec changeset → impacted TESTs over the realization traces.
 *
 * `graph` is the whole loaded graph (the caller decides where it comes from: the
 * Kuzu store or a committed snapshot). `depth` is a floor of 4 hops — both
 * MOD→FUNC→REQ→TEST and MOD→FUNC→FLOW→SCHEMA→TEST need up to four directed turns,
 * so a smaller caller default must not cut the chain short; callers may ask for more.
 */
export function impactedTests(anfrage: TestImpactAnfrage): TestImpactResult {
  const { changeSet, depth } = TestImpactAnfrageSchema.parse(anfrage);
  // Geprueft ist der Graph; gerechnet wird auf dem Original, die Kopie des Schemas verloere Felder.
  const { graph } = anfrage;
  const nodeById = new Map<string, GraphNode>(graph.nodes.map((n) => [n.uid, n]));
  const isType = (id: string, type: string): boolean => nodeById.get(id)?.type === type;
  const outgoing = new Map<string, GraphEdge[]>();
  const incoming = new Map<string, GraphEdge[]>();
  const index = (map: Map<string, GraphEdge[]>, key: string, edge: GraphEdge): void => {
    const bucket = map.get(key);
    if (bucket) bucket.push(edge);
    else map.set(key, [edge]);
  };
  for (const e of graph.edges) {
    index(outgoing, e.sourceId, e);
    index(incoming, e.targetId, e);
  }

  const edgeMap = new Map<string, GraphEdge>();
  const anchors = new Set<string>(changeSet); // realization closure (changeset + specs it fulfils)
  const testIds = new Set<string>();
  const visited = new Set<string>();
  const maxHops = Math.max(depth, 4);

  let frontier = [...changeSet];
  for (let hop = 0; hop < maxHops && frontier.length > 0; hop++) {
    const next: string[] = [];
    for (const cur of frontier) {
      if (visited.has(cur)) continue;
      visited.add(cur);
      // The 1-hop neighbourhood of `cur`, classified by trace semantics — the same
      // filtering `graph_expand` does when it prunes by edge type.
      const curType = nodeById.get(cur)?.type;
      for (const e of [...(outgoing.get(cur) ?? []), ...(incoming.get(cur) ?? [])]) {
        edgeMap.set(`${e.sourceId}|${e.edgeType}|${e.targetId}`, e);
        const other = e.sourceId === cur ? e.targetId : e.sourceId;
        if (e.edgeType === 'verify' && e.targetId === cur) {
          testIds.add(e.sourceId); // TEST → cur (cur is a verified anchor)
        } else if (e.edgeType === 'satisfy' && e.sourceId === cur && !anchors.has(e.targetId)) {
          anchors.add(e.targetId); // cur → spec
          next.push(e.targetId);
        } else if (e.edgeType === 'allocate' && e.targetId === cur && !anchors.has(e.sourceId)) {
          anchors.add(e.sourceId); // MOD ← FUNC
          next.push(e.sourceId);
        } else if (e.edgeType === 'io' && curType === 'FUNC' && isType(other, 'FLOW') && !anchors.has(other)) {
          anchors.add(other); // FUNC ↔ FLOW (produced or consumed) — only FROM a FUNC, never from a FLOW onward
          next.push(other);
        } else if (e.edgeType === 'relation' && curType === 'FLOW' && e.sourceId === cur && isType(e.targetId, 'SCHEMA') && !anchors.has(e.targetId)) {
          anchors.add(e.targetId); // FLOW → SCHEMA (the contract)
          next.push(e.targetId);
        }
      }
    }
    frontier = next;
  }

  // Assemble the directed subgraph: realization anchors ∪ impacted TESTs, with the
  // edges that run BETWEEN kept nodes (a dangling edge would claim a node the caller
  // never receives).
  const keep = new Set<string>([...anchors, ...testIds]);
  const nodes = [...keep].map((id) => nodeById.get(id)).filter((n): n is GraphNode => n !== undefined);
  const edges = [...edgeMap.values()].filter((e) => keep.has(e.sourceId) && keep.has(e.targetId));
  return { nodes, edges, anchors: [...anchors], testIds: [...testIds] };
}
