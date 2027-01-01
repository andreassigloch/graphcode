/**
 * harness-import.ts — the IMPORT / SEED / RESEED path (split out of harness.ts by
 * CR-GC-260, the one candidate that CR names for this module).
 *
 * These three operations write the store WITHOUT going through the Apply-Gate: they
 * load an already-materialized graph (the committed SSOT) rather than apply a command
 * batch. That is exactly why they are worth reading on their own — the gate's rules do
 * not run here, so the invariant this path owns is `unverifiedReqs`: a bulk import
 * bypasses R-01, so every REQ without a verify-traced TEST is SURFACED (and, for
 * untrusted input, rejected). CR-GC-203 item 6.
 *
 * What did NOT move here, deliberately: the Apply-Gate sits in gate.ts (CR-GC-504), the write
 * mutex (O3) in harness.ts; the store lock (O2) and every store write sit in graph-store.ts,
 * which hands this module a narrow port (CR-GC-503). The gate is governance, not formatting —
 * `reseed()` still calls into this module from INSIDE the O3 mutex, so a reseed can never
 * interleave with a mutate.
 *
 * @author andreas@siglochconsulting
 */
import { existsSync, readdirSync } from 'node:fs';
import { basename, join } from 'node:path';
import { z } from 'zod/v4';
import { GraphSchema } from '@sigloch/graph-api-core';
import type { Graph, GraphNode, GraphEdge } from '@sigloch/graph-api-core';
import { traceRejection } from '@sigloch/contracts/se';
import type { ElementType, ReqKind, TraceType } from '@sigloch/contracts/se';
import { elementToNode } from './element-node.js';
import { clearExportPending } from './export-marker.js';
import { writeSnapshotStamp } from './snapshot-stamp.js';
import { ModellDatei } from './modell-datei.js';

/** SCHEMA-snapshot-pfad-anfrage: das Repo und, wenn bekannt, die systemId, mit der der Export schreibt. */
export const SnapshotPfadAnfrageSchema = z.strictObject({
  repoRoot: z.string().min(1),
  systemId: z.string().min(1).optional(),
});
/** SCHEMA-snapshot-pfad: der Pfad der Modelldatei, relativ zum Repo. */
export const SnapshotPfadSchema = z.string().min(1);

/**
 * THE one derivation of the committed snapshot path (CR-GC-374, CR-GC-1235):
 * `docs/graph/<systemId>.graph.json`, relative to the repo root — from the same
 * systemId the export writes with. Wer die systemId nicht kennt (Testauswahl, Typbindung,
 * Vertragstests), laesst sie weg: dann gilt die Datei mit dem Namen des Ordners, sonst die
 * erste vorhandene; ohne Modelldatei ein Fehler, nie ein erfundener Pfad.
 */
export function snapshotPfad(anfrage: z.infer<typeof SnapshotPfadAnfrageSchema>): z.infer<typeof SnapshotPfadSchema> {
  const { repoRoot, systemId } = SnapshotPfadAnfrageSchema.parse(anfrage);
  const verzeichnis = join('docs', 'graph');
  if (systemId !== undefined) return SnapshotPfadSchema.parse(join(verzeichnis, `${systemId}.graph.json`));
  const dir = join(repoRoot, verzeichnis);
  const dateien = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.graph.json')).sort() : [];
  if (dateien.length === 0) throw new Error(`kein Snapshot in ${dir}`);
  const eigene = dateien.find((f) => f === `${basename(repoRoot)}.graph.json`);
  return SnapshotPfadSchema.parse(join(verzeichnis, eigene ?? dateien[0]));
}

/**
 * Shape of the materialized OntologyGraph in docs/graph/*.graph.json — ein Zod-Schema, kein Typ
 * (CR-GC-644). Die Datei kommt von der Platte und wurde bis hierher per `as` behauptet; jetzt wird
 * sie geprueft, wo sie das Programm betritt. Elemente und Kanten bleiben LOSE: die flachen
 * Attribute (testRefs, realRef, kinds, …) haben ihre eigenen Vertraege und Leser.
 */
export const OntologyJsonSchema = z.object({
  elements: z.array(z.looseObject({ id: z.string(), type: z.string(), name: z.string(), description: z.string().optional() })),
  traces: z.array(z.looseObject({ source: z.string(), target: z.string(), type: z.string() })),
  /** Trailer: die Version des Graphen, aus dem die Datei geschrieben wurde (CR-GC-300). */
  graphVersion: z.number().int().nonnegative().optional(),
});
export type OntologyJson = z.infer<typeof OntologyJsonSchema>;

/** SCHEMA-snapshot-stand: der Graph einer Modelldatei und ihre Version, 0 ohne Trailer. */
export const SnapshotStandSchema = z.strictObject({ graph: GraphSchema, graphVersion: z.number().int().nonnegative() });
export type SnapshotStand = z.infer<typeof SnapshotStandSchema>;

/** A committed trace the store cannot hold: no TRACE_PATTERN admits its type pair (CR-GC-530). Zod seit CR-GC-644. */
export const RejectedTraceSchema = z.object({
  source: z.string(),
  target: z.string(),
  type: z.string(),
  reason: z.literal('no-pattern'),
});
export type RejectedTrace = z.infer<typeof RejectedTraceSchema>;

/** SCHEMA-kanten-ohne-muster-anfrage und -antwort: der Graph hinein, seine nicht speicherbaren Kanten heraus. */
export const KantenOhneMusterAnfrageSchema = z.strictObject({ graph: GraphSchema });
export const KantenOhneMusterSchema = z.array(RejectedTraceSchema);

/** SCHEMA-import-result: was der Import geladen hat, und was er dabei nennen muss (CR-GC-1242). */
export const ImportResultSchema = z.object({
  nodes: z.number().int().nonnegative(),
  edges: z.number().int().nonnegative(),
  unverifiedReqs: z.array(z.string()),
  rejectedTraces: KantenOhneMusterSchema,
});
export type ImportResult = z.infer<typeof ImportResultSchema>;

/** `leeren` ersetzt den Store (Reseed): geleert wird erst, wenn die Quelle gelesen und geprueft ist. */
export const ImportOptionenSchema = z.object({
  rejectUnverifiedReqs: z.boolean().optional(),
  leeren: z.boolean().optional(),
});
export type ImportOptionen = z.infer<typeof ImportOptionenSchema>;

/**
 * The narrow slice of the harness this path touches — the store handle, the in-memory
 * working copy and the repo root. Passing it explicitly (instead of the whole harness)
 * keeps the gate out of reach from here by construction.
 */
export interface ImportTarget {
  readonly repoRoot: string;
  /** The scope's systemId — names the SYS anchor this path ensures (CR-GC-302). */
  readonly systemId: string;
  /** Write nodes + edges to the store, then make them the working copy. */
  replace(graph: Graph): Promise<void>;
  /** Empty store and working copy (reseed). */
  clear(): Promise<void>;
}

/**
 * SCHEMA-import-access: the contract of the import port (FLOW-import-target, CR-GC-1012).
 * Two texts and two functions. `satisfies` ties the list to the interface: a new member
 * without a contract line is a type error. Strict, so a port that carries more — a store
 * handle, a setter — is rejected at the handover. The producer `importTarget()` parses
 * and returns the original (FAQ erzeuger-parst-vertrag).
 */
export const ImportTargetSchema = z.strictObject({
  repoRoot: z.string().min(1),
  systemId: z.string().min(1),
  replace: z.function({ input: [z.any()], output: z.promise(z.void()) }),
  clear: z.function({ output: z.promise(z.void()) }),
} satisfies Record<keyof ImportTarget, z.ZodType>);

/** SCHEMA-seed-from-json-anfrage: das Ziel; ohne Pfad gilt der Snapshot des Systems (CR-GC-1242). */
export const SeedFromJsonAnfrageSchema = z.object({
  target: ImportTargetSchema,
  relPath: SnapshotPfadSchema.optional(),
  opts: ImportOptionenSchema.optional(),
});

/** SCHEMA-apply-reseed-anfrage: das Ziel und die Datei, die den Store ersetzt (CR-GC-1242). */
export const ApplyReseedAnfrageSchema = z.object({ target: ImportTargetSchema, relPath: SnapshotPfadSchema });

/** SCHEMA-held-back-traces-anfrage: das Repo, das System und der lebende Graph (CR-GC-1242). */
export const HeldBackTracesAnfrageSchema = z.object({
  repoRoot: z.string().min(1),
  systemId: z.string().min(1),
  live: GraphSchema,
});

/**
 * Ensure the imported node set carries a SYS anchor (CR-GC-302).
 *
 * The SYS node anchors AF-01..05 (the analysis-freshness stamps live under
 * `SYS.attributes.analysisFreshness.<artifact>.graphVersion`) and
 * `graph_generate`'s intent (read from `SYS.description`). Without one, the AF rules
 * take their vacuous exemption ("nothing to anchor on yet") — a never-performed
 * analysis then looks exactly like a completed one. Code-shaped imports (graphify:
 * FUNC/MOD/FLOW/SCHEMA) never bring a SYS, so the substrate supplies it.
 *
 * ENSURE, never overwrite: any source-supplied SYS — one or several — is returned
 * untouched. Two SYS is a modelling problem the rules report; making it three would
 * not help. The anchor carries no description on purpose: an invented intent would
 * be worse than an empty one, since `graph_generate` reads it as the human's words.
 */
export function ensureSystemNode(nodes: GraphNode[], systemId: string): GraphNode[] {
  if (nodes.some((n) => n.type === 'SYS')) return nodes;
  return [
    ...nodes,
    {
      uid: `SYS-${systemId}`,
      type: 'SYS',
      name: systemId,
      description: '',
      attributes: { status: 'draft' },
    },
  ];
}

/** SCHEMA-import-anfrage: das Ziel und der gelesene Bestand; geprueft wird er im Import (CR-GC-1251). */
export const ImportAnfrageSchema = z.object({
  target: ImportTargetSchema,
  ontology: OntologyJsonSchema,
  opts: ImportOptionenSchema.optional(),
});

/**
 * Import a materialized OntologyGraph (elements/traces) into the store, making
 * the DB the runtime SSOT (REQ-graph-is-ssot / REQ-import-se-ontology).
 * elements → GraphNode (uid=id, type, name, description, attributes=rest),
 * traces   → GraphEdge (sourceId=source, targetId=target, edgeType=type).
 */
export async function importOntologyGraph({
  target,
  ontology,
  opts,
}: z.infer<typeof ImportAnfrageSchema>): Promise<ImportResult> {
  // CR-GC-302: the SYS anchor is ensured HERE, on the one choke point every bulk path
  // funnels through (seedFromJsonFile → importOntologyGraph, applyReseed →
  // seedFromJsonFile), so there is no second place to forget it.
  const abgebildet = leseSnapshot(ontology).graph;
  const nodes: GraphNode[] = ensureSystemNode(abgebildet.nodes, target.systemId);
  const traces: GraphEdge[] = abgebildet.edges;

  // CR-GC-530: a grammar change can remove a pattern the committed graph still uses
  // (CR-SM-266 D1: ACTOR -io-> UC). The store's rel tables are built from the same
  // patterns, so such a trace aborted the whole seed — and with it the gate that should
  // repair it. Hold back the traces `kantenOhneMuster` names; a kinds verdict loads and
  // stays visible as R-18. Held-back traces are NAMED, never silently dropped: the host
  // warns, graph_readiness lists them (CR-GC-532), and graph_export refuses until a gated
  // delete-edge accepts the repair.
  const rejectedTraces = kantenOhneMuster({ graph: { nodes, edges: traces } });
  const edges = traces.filter(
    (e) => !rejectedTraces.some((t) => t.source === e.sourceId && t.type === e.edgeType && t.target === e.targetId),
  );

  // REQ-with-test invariant (CR-GC-203 item 6): bulk import bypasses the gate's
  // R-01 check, so a REQ without a verify-traced TEST could enter silently (how
  // the historical unverified REQs landed). SURFACE every such REQ here so the
  // bypass is never silent; `rejectUnverifiedReqs` makes it a hard refusal for
  // untrusted imports. The self-seed loads the already-governed committed graph
  // (spec-green) so it flags nothing — and must NOT reject, or the host start would
  // deadlock on any future accrued debt.
  const verifiedReqs = new Set(edges.filter((e) => e.edgeType === 'verify').map((e) => e.targetId));
  const unverifiedReqs = nodes.filter((n) => n.type === 'REQ' && !verifiedReqs.has(n.uid)).map((n) => n.uid);
  if (opts?.rejectUnverifiedReqs && unverifiedReqs.length > 0) {
    throw new Error(
      `Import rejected: ${unverifiedReqs.length} REQ(s) without a verify-traced TEST ` +
        `(${unverifiedReqs.join(', ')}). Author each REQ together with a TEST + verify ` +
        `trace — the REQ-with-test invariant holds on every write path (CR-GC-203 item 6).`,
    );
  }

  if (opts?.leeren) await target.clear();
  await target.replace({ nodes, edges });
  return { nodes: nodes.length, edges: edges.length, unverifiedReqs, rejectedTraces };
}

/**
 * Der eine Weg von der Inhaltsform der SSOT-Datei zum Graphen (CR-GC-1208, CR-GC-1235): prueft den
 * Vertrag (`OntologyJsonSchema`, CR-GC-644) und bildet ab wie der Import in den Store. Rein; ohne
 * SYS-Anker und ohne Pruefung gegen Muster. Import, Sicht-Ablage (die Datei eines Commits), Testauswahl,
 * Typbindung und der Startwert der Versionszaehlung lesen den Inhalt hier.
 * Single import mapping, shared with scripts/export-graph.mjs (CR-GC-219): flattens the
 * redundant nested `attributes` artifact so the SSOT never carries it.
 */
export function leseSnapshot(input: unknown): SnapshotStand {
  const ontology = OntologyJsonSchema.parse(input);
  const stand: SnapshotStand = {
    graph: {
      nodes: ontology.elements.map((e) => elementToNode(e as Record<string, unknown>)),
      edges: ontology.traces.map(traceToEdge),
    },
    graphVersion: ontology.graphVersion ?? 0,
  };
  SnapshotStandSchema.parse(stand);
  return stand;
}

/** The one trace → edge mapping of the import path (seed and heldBackTraces read the same file). */
function traceToEdge(t: OntologyJson['traces'][number]): GraphEdge {
  const { source, target, type, ...rest } = t;
  return { sourceId: source, targetId: target, edgeType: type, attributes: rest };
}

/**
 * Die Kanten eines Graphen, die der Store nicht halten kann: R-18's own routine (`traceRejection`)
 * with R-18's inputs, narrowed to `no-pattern` (CR-GC-530). The seed and heldBackTraces both judge
 * through here. Eine Kante mit fehlendem Endpunkt ist R-08, nicht diese Pruefung.
 */
export function kantenOhneMuster(anfrage: z.infer<typeof KantenOhneMusterAnfrageSchema>): RejectedTrace[] {
  const { graph } = KantenOhneMusterAnfrageSchema.parse(anfrage);
  const nodeByUid = new Map(graph.nodes.map((n) => [n.uid, n]));
  return KantenOhneMusterSchema.parse(
    graph.edges.flatMap((e) => {
      const src = nodeByUid.get(e.sourceId);
      const tgt = nodeByUid.get(e.targetId);
      if (!src || !tgt) return [];
      const verdict = traceRejection({
        source: src.type as ElementType,
        target: tgt.type as ElementType,
        type: e.edgeType as TraceType,
        label: e.attributes.label as string | undefined,
        sourceKinds: src.attributes.kinds as readonly ReqKind[] | undefined,
        targetKinds: tgt.attributes.kinds as readonly ReqKind[] | undefined,
      });
      return verdict?.reason === 'no-pattern' ? [{ source: e.sourceId, target: e.targetId, type: e.edgeType, reason: 'no-pattern' }] : [];
    }),
  );
}

/**
 * CR-GC-532: the committed traces the live graph lacks because no pattern admits them.
 * DERIVED on every call, never remembered — a restart runs no seed (the store is not empty),
 * so a remembered list would be gone while the traces are still missing. It empties with
 * the graph_export that finishes the repair. Empty when there is no committed file.
 */
export function heldBackTraces({ repoRoot, systemId, live }: z.infer<typeof HeldBackTracesAnfrageSchema>): RejectedTrace[] {
  const abs = join(repoRoot, snapshotPfad({ repoRoot, systemId }));
  const text = new ModellDatei().text(abs);
  if (text === null) return [];
  const committed = leseSnapshot(JSON.parse(text)).graph;
  const kantenSchluessel = (source: string, type: string, target: string): string => `${source}>${type}>${target}`;
  const liveKeys = new Set(live.edges.map((e) => kantenSchluessel(e.sourceId, e.edgeType, e.targetId)));
  return kantenOhneMuster({ graph: committed }).filter((t) => !liveKeys.has(kantenSchluessel(t.source, t.type, t.target)));
}

/** Load + import the materialized graph JSON from `<repoRoot>/docs/graph/`. */
export async function seedFromJsonFile({
  target,
  relPath = snapshotPfad({ repoRoot: target.repoRoot, systemId: target.systemId }),
  opts,
}: z.infer<typeof SeedFromJsonAnfrageSchema>): Promise<ImportResult> {
  const abs = join(target.repoRoot, relPath);
  const raw = new ModellDatei().text(abs);
  // Der Code ENOENT bleibt: `graphcode reseed` und der Start unterscheiden daran die fehlende Datei.
  if (raw === null) throw Object.assign(new Error(`ENOENT: no such file or directory, open '${abs}'`), { code: 'ENOENT' });
  const result = await importOntologyGraph({ target, ontology: JSON.parse(raw), opts });
  // CR-GC-931: der Store stammt jetzt aus dieser Datei — Stempel, damit der naechste Start eine
  // spaetere Aenderung der Datei (pull, checkout) erkennt. Nur fuer den Snapshot des Systems.
  if (relPath === snapshotPfad({ repoRoot: target.repoRoot, systemId: target.systemId })) writeSnapshotStamp({ repoRoot: target.repoRoot, snapshotRel: relPath });
  return result;
}

/**
 * Read and check the committed graph, then clear the store IN-PROCESS through the open handle (`deleteNodes` issues
 * `DETACH DELETE`, dropping incident edges with each node — no separate edge wipe),
 * and import it. Eine unlesbare Datei laesst den Store stehen (CR-GC-1235). Replaces the stop-server → `rm .graphcode/kuzu*`
 * → restart dance, which corrupts the store when the file is removed under a live
 * handle. Discards any un-exported gate mutations; pairs with the CR-GC-201 drift
 * warning. The CALLER holds the O3 write mutex — never invoke this bare.
 */
export async function applyReseed({ target, relPath }: z.infer<typeof ApplyReseedAnfrageSchema>): Promise<ImportResult> {
  const result = await seedFromJsonFile({ target, relPath, opts: { leeren: true } });
  // CR-GC-217: the store now equals the committed snapshot again — clear the
  // drift marker so a post-checkout recall (`git checkout <sha>` + reseed) leaves
  // a clean working state, not a phantom "export pending".
  clearExportPending(target.repoRoot);
  return result;
}
