/**
 * apply-commands.ts — ein Mutations-Batch auf einem KANDIDATEN-Graphen (CR-GC-503).
 *
 * Reine Funktion: sie bekommt eine Kopie, wendet die Kommandos an und liefert den
 * Kandidaten samt Persistenz-Delta. Den Arbeitszustand beruehrt sie nicht — ob der
 * Kandidat uebernommen wird, entscheidet das Gate, und schreiben darf ihn nur der
 * GraphStore. Bis CR-GC-503 aenderte GraphCodeHarness `this.graph` in place und rollte
 * bei einem Block per Snapshot zurueck.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { GraphDeltaSchema, GraphSchema, updateEdge, mergeNodes, type Graph, type GraphNode, type GraphEdge } from '@sigloch/graph-api-core';
import { normalizeReqKinds } from '@sigloch/contracts/se';
import { MutateCommandSchema, type MutateCommand } from '@sigloch/contracts/harness';
import type { GraphDelta } from './graph-store.js';

/** Kopie, auf der ein Batch laufen darf, ohne das Original zu veraendern. */
export function cloneGraph(g: Graph): Graph {
  return {
    nodes: g.nodes.map((n) => ({ ...n, attributes: { ...n.attributes } })),
    edges: g.edges.map((e) => ({ ...e, attributes: { ...e.attributes } })),
  };
}

/** Edges by their store identity (source|type|target) — first occurrence wins. */
function dedupeEdges(edges: GraphEdge[]): GraphEdge[] {
  const seen = new Set<string>();
  return edges.filter((e) => {
    const key = `${e.sourceId}|${e.edgeType}|${e.targetId}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Structural equality with key order ignored (attributes are free-form records). */
function sameNode(a: GraphNode, b: GraphNode): boolean {
  return canonical(a) === canonical(b);
}

function canonical(v: unknown): string {
  return JSON.stringify(v, (_k, val: unknown) =>
    val && typeof val === 'object' && !Array.isArray(val)
      ? Object.fromEntries(Object.keys(val as Record<string, unknown>).sort().map((k) => [k, (val as Record<string, unknown>)[k]]))
      : val,
  );
}

/**
 * CR-GC-551 — `kinds` wird beim SCHREIBEN zur Liste, nicht erst beim Lesen.
 *
 * `normalizeReqKinds` lief auf dem Schreibpfad nur in `GraphService` (`graph-api-core`,
 * CR-195d), und graphcodes Apply-Pfad geht dort nicht durch: hier wurde `attributes` roh
 * gemischt und persistiert, was kam. Gemessen am Lauf vom 2026-09-19 trugen 49 von 49
 * autorierten REQ ihre `kinds` als Zeichenkette — bei null Gate-Ablehnungen, weil die LESER
 * normalisieren und das Urteil damit richtig blieb. Ein Persistenz-, kein Urteilsdefekt: still
 * verloren gingen die Sichten, die auf Listen-Mitgliedschaft filtern (NFR-Register, ConOps),
 * und die `kinds`-Kandidaten von R-02.
 *
 * Genau EINE Stelle, am Produzenten, fuer `add-node` UND `update-node` — beide laufen durch
 * diesen Merge. Die Leser-Toleranz bleibt unangetastet: Bestandsgraphen tragen den String noch.
 * `undefined` bleibt `undefined` — eine leere Liste ist eine andere Aussage als "nicht gesetzt".
 */
function normalisiereAttribute(attrs: Record<string, unknown>): Record<string, unknown> {
  if (attrs.kinds === undefined) return attrs;
  return { ...attrs, kinds: normalizeReqKinds(attrs.kinds) };
}

/** Der Aufruf von `entwurfAus` (SCHEMA-zug-entwurf-anfrage, CR-GC-1234): der Stand und die Kommandos des Zugs. */
export const ZugEntwurfAnfrageSchema = z.strictObject({ graph: GraphSchema, commands: z.array(MutateCommandSchema) });
export interface ZugEntwurfAnfrage {
  graph: Graph;
  commands: MutateCommand[];
}

/** Der Entwurf eines Zugs (SCHEMA-zug-entwurf): der Graph danach und das Delta fuer den Store. */
export const ZugEntwurfSchema = z.strictObject({ graph: GraphSchema, delta: GraphDeltaSchema });
export type ZugEntwurf = z.infer<typeof ZugEntwurfSchema>;

/**
 * Rechnet einen Zug auf einer Kopie (CR-GC-1234): der uebergebene Stand bleibt unberuehrt. Der eine Weg
 * fuer das Gate (Kandidat vor dem Urteil) und die Sicht-Ablage (Stand mit Aenderungssatz).
 */
export function entwurfAus(anfrage: ZugEntwurfAnfrage): ZugEntwurf {
  ZugEntwurfAnfrageSchema.parse(anfrage);
  const entwurf: ZugEntwurf = applyCommands(cloneGraph(anfrage.graph), anfrage.commands);
  ZugEntwurfSchema.parse(entwurf);
  return entwurf;
}

/** Apply commands to `candidate`; return the resulting graph and the persistence delta. */
export function applyCommands(candidate: Graph, commands: MutateCommand[]): { graph: Graph; delta: GraphDelta } {
  let graph = candidate;
  const delta: GraphDelta = { upsertNodes: [], deleteNodes: [], upsertEdges: [], deleteEdges: [] };
  for (const cmd of commands) {
    switch (cmd.op) {
      case 'add-node':
      case 'update-node': {
        const existingIdx = graph.nodes.findIndex((n) => n.uid === cmd.node.uid);
        const base = existingIdx >= 0 ? graph.nodes[existingIdx] : undefined;
        const node: GraphNode = {
          uid: cmd.node.uid,
          type: cmd.node.type ?? base?.type ?? 'REQ',
          name: cmd.node.name ?? base?.name ?? cmd.node.uid,
          description: cmd.node.description ?? base?.description ?? '',
          attributes: normalisiereAttribute({ ...(base?.attributes ?? {}), ...(cmd.node.attributes ?? {}) }),
        };
        // CR-GC-524: an upsert that leaves the node as it was is not a mutation —
        // it must not reach the delta, or the gate reports progress where none is.
        if (base && sameNode(base, node)) break;
        if (existingIdx >= 0) graph.nodes[existingIdx] = node;
        else graph.nodes.push(node);
        delta.upsertNodes.push(node);
        break;
      }
      case 'delete-node': {
        graph.nodes = graph.nodes.filter((n) => n.uid !== cmd.uid);
        // Drop edges incident to the removed node.
        const orphaned = graph.edges.filter((e) => e.sourceId === cmd.uid || e.targetId === cmd.uid);
        graph.edges = graph.edges.filter((e) => e.sourceId !== cmd.uid && e.targetId !== cmd.uid);
        delta.deleteNodes.push(cmd.uid);
        for (const e of orphaned) {
          delta.deleteEdges.push({ sourceId: e.sourceId, targetId: e.targetId, edgeType: e.edgeType });
        }
        break;
      }
      case 'add-edge': {
        const edge: GraphEdge = {
          sourceId: cmd.edge.sourceId,
          targetId: cmd.edge.targetId,
          edgeType: cmd.edge.edgeType,
          attributes: cmd.edge.attributes ?? {},
        };
        const exists = graph.edges.some(
          (e) => e.sourceId === edge.sourceId && e.targetId === edge.targetId && e.edgeType === edge.edgeType,
        );
        if (!exists) graph.edges.push(edge);
        delta.upsertEdges.push(edge);
        break;
      }
      case 'delete-edge': {
        const key = cmd.edge;
        graph.edges = graph.edges.filter(
          (e) => !(e.sourceId === key.sourceId && e.targetId === key.targetId && e.edgeType === key.edgeType),
        );
        delta.deleteEdges.push(key);
        break;
      }
      // CR-GC-238: type-change / flip / attribute-patch as ONE semantic op —
      // the audit entry stays `update-edge`, distinguishable from delete+add.
      // Rewiring semantics live once in graph-api-core (CR-198); this function
      // only turns the result into a persistence delta.
      case 'update-edge': {
        const key = cmd.edge;
        let result: ReturnType<typeof updateEdge>;
        try {
          result = updateEdge(graph, key, cmd.set);
        } catch {
          break; // unknown edge → no-op (mutations: 0), same as delete-edge
        }
        graph = result.graph;
        // Attribute-only patch keeps the edge identity — a delete of the old key
        // would remove the just-upserted edge from the store (persist runs upserts
        // before deletes), so only push the delete when the identity changed.
        const { removed, added } = result;
        const identityChanged =
          added.sourceId !== removed.sourceId || added.targetId !== removed.targetId || added.edgeType !== removed.edgeType;
        if (identityChanged) delta.deleteEdges.push({ sourceId: removed.sourceId, targetId: removed.targetId, edgeType: removed.edgeType });
        delta.upsertEdges.push(added);
        break;
      }
      // CR-GC-238: target absorbs source — incident edges rewired, source deleted.
      // An illegal result (R-18 pair, R-08 missing target) blocks via delta rules.
      case 'merge-nodes': {
        const { sourceUid, targetUid } = cmd;
        let result: ReturnType<typeof mergeNodes>;
        try {
          result = mergeNodes(graph, sourceUid, targetUid);
        } catch {
          break; // same uid or unknown source → no-op
        }
        // graph-api-core's mergeNodes dedupes a rewired edge only against what it has
        // ALREADY collected, so ordering decides: if the source's edge precedes the
        // target's identical one, the pre-existing edge is appended unchecked and the
        // graph carries the same (source, type, target) twice. Kuzu keys on that triple
        // and silently keeps one — the in-memory graph then claims an edge the store
        // does not have (CR-GC-384; upstream fix belongs in graph-api-core).
        graph = { nodes: result.graph.nodes, edges: dedupeEdges(result.graph.edges) };
        for (const e of result.removedEdges) {
          delta.deleteEdges.push({ sourceId: e.sourceId, targetId: e.targetId, edgeType: e.edgeType });
        }
        delta.upsertEdges.push(...dedupeEdges(result.addedEdges));
        delta.deleteNodes.push(result.removedNode);
        break;
      }
    }
  }
  return { graph, delta };
}
