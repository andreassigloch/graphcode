/**
 * tools/export.ts — graph_export, the single graph→docs sync path (MOD-mcp-tools).
 *
 * Also the home of `assertInRepo()` (CR-GC-255 Decision §6 parked it in mcp-tools.ts
 * until this split): the containment guard for write targets that are NOT ontology
 * fields. `*Ref.file` paths are closed at the contract root by contracts'
 * `RepoRelativePathSchema`; this guard covers tool input and is the backstop that
 * catches a future third sink. Exactly one guard implementation, here.
 *
 * @author andreas@siglochconsulting
 */

import { join, dirname, resolve, relative, isAbsolute, basename } from 'node:path';
import { mkdirSync, writeFileSync, existsSync, readFileSync, renameSync, unlinkSync } from 'node:fs';
import { z } from 'zod/v4';
import { exportGraphJson, exportMarkdown, renderTestStubs, renderSchemaStubs, MarkdownViewSchema, MARKDOWN_VIEWS, VIEW_FILENAMES } from './exporter.js';
import { clearExportPending } from '../kernel/export-marker.js';
import { writeSnapshotStamp } from '../kernel/snapshot-stamp.js';
import { countUnfedMutations } from './trajectory.js';
import { TRAJECTORY_FILE } from '../kernel/workspace.js';
import { graphSnapshotRel, heldBackTraces } from '../kernel/harness-import.js';
import type { MCPTool, MCPToolRegistry, ToolPort } from '../kernel/tool-contract.js';
import type { AuditEntry } from '@sigloch/graph-api-core';
import type { MutateCommand } from '@sigloch/contracts/harness';

/**
 * Die Antwort von graph_export (SCHEMA-export-answer). Der Handler parst sie beim Erzeugen (RC-04).
 * `unfedMutations` steht nur, wenn es groesser als 0 ist (CR-GC-449).
 */
export const GraphExportAnswerSchema = z.object({
  graphJson: z.object({
    path: z.string().min(1),
    bytes: z.number().int().nonnegative(),
    nodes: z.number().int().nonnegative(),
    edges: z.number().int().nonnegative(),
  }),
  views: z.array(z.object({ view: MarkdownViewSchema, path: z.string().min(1), bytes: z.number().int().nonnegative() })),
  stubs: z.array(z.string().min(1)),
  unfedMutations: z.number().int().positive().optional(),
});
export type GraphExportAnswer = z.infer<typeof GraphExportAnswerSchema>;

/**
 * Provenance for the refuse-to-clobber guard's escape hatch (CR-GC-296,
 * GVE-Audit F9, "export-after-own-mutate"): which node/edge identities the
 * AUDITED, APPLIED command batches actually removed. Deleting a node also
 * silently drops its incident edges (the gate never emits a paired
 * delete-edge for every edge a delete-node/merge-nodes takes with it), so a
 * dropped edge counts as accounted-for when EITHER its own delete-edge is
 * audited OR either endpoint was an audited node deletion.
 */
function ownDeletionProvenance(entries: readonly AuditEntry[]): {
  deletedNodeUids: Set<string>;
  deletedEdgeKeys: Set<string>;
} {
  const deletedNodeUids = new Set<string>();
  const deletedEdgeKeys = new Set<string>();
  for (const entry of entries) {
    if (entry.result !== 'applied') continue;
    for (const cmd of (entry.commands ?? []) as MutateCommand[]) {
      if (cmd.op === 'delete-node') deletedNodeUids.add(cmd.uid);
      else if (cmd.op === 'delete-edge') {
        deletedEdgeKeys.add(`${cmd.edge.sourceId}>${cmd.edge.edgeType}>${cmd.edge.targetId}`);
      } else if (cmd.op === 'merge-nodes') deletedNodeUids.add(cmd.sourceUid);
    }
  }
  return { deletedNodeUids, deletedEdgeKeys };
}

/** True iff every dropped node/edge is covered by an audited own-process deletion. */
function isOwnMutateDeletion(
  droppedNodes: readonly string[],
  droppedEdges: readonly string[],
  provenance: ReturnType<typeof ownDeletionProvenance>,
): boolean {
  const { deletedNodeUids, deletedEdgeKeys } = provenance;
  if (!droppedNodes.every((id) => deletedNodeUids.has(id))) return false;
  return droppedEdges.every((key) => {
    if (deletedEdgeKeys.has(key)) return true;
    const [source, , target] = key.split('>');
    return deletedNodeUids.has(source) || deletedNodeUids.has(target);
  });
}

/**
 * Path containment for graph-/agent-supplied write targets (CR-GC-255).
 *
 * The ontology closes the `*Ref.file` sinks at the contract root (`RepoRelativePathSchema`).
 * This is the guard for what contracts CANNOT cover — tool input that is not an ontology
 * field — and the backstop that also catches a future third sink: every write target of a
 * tool passes through here before `writeFileSync`. Rejecting is not cosmetic: a JSON written
 * outside `docs/graph/` escapes BOTH the deny-graph-write hook glob and the pre-commit
 * freshness guard while `clearExportPending()` still fires — drift marker gone, SSOT stale.
 */
export function assertInRepo(repoRoot: string, rel: string): string {
  const abs = resolve(repoRoot, rel);
  const back = relative(repoRoot, abs);
  if (back === '' || back.startsWith('..') || isAbsolute(back)) {
    throw new Error(
      `path containment violated: '${rel}' resolves outside the repo root (${repoRoot}). ` +
        'Write targets must stay repo-relative (CR-GC-255).',
    );
  }
  return abs;
}

/**
 * Schreiben, das ein paralleler LESER nie halbfertig sieht (CR-GC-323).
 *
 * `writeFileSync` truncated erst und schreibt dann — wer die Datei in diesem Fenster
 * liest, bekommt eine abgeschnittene JSON (400 KB Graph, ein Leser pro Datei-Watcher).
 * Bei manuellem Export war das Fenster selten genug, um nie aufzufallen; mit dem
 * Auto-Export nach jeder Mutation nicht mehr. Temp-Datei im SELBEN Verzeichnis (rename
 * ist nur innerhalb eines Dateisystems atomar) + `renameSync` — der Leser sieht
 * entweder den alten oder den neuen Inhalt, nie einen dritten.
 */
export function writeFileAtomic(abs: string, content: string): void {
  const tmp = join(dirname(abs), `.${basename(abs)}.tmp-${process.pid}`);
  try {
    writeFileSync(tmp, content);
    renameSync(tmp, abs);
  } catch (err) {
    try {
      unlinkSync(tmp);
    } catch {
      /* schon weg */
    }
    throw err;
  }
}

export const GraphExportInputSchema = z.object({
  name: z
    .string()
    .regex(/^[A-Za-z0-9._-]+$/, 'name must be a bare basename: letters, digits, dot, underscore, hyphen — no path separator')
    .optional()
    .describe('Base filename for the graph JSON (default: scope.systemId). Bare basename, no path separator.'),
  views: z.array(MarkdownViewSchema).optional().describe('Markdown views to render (default: all)'),
  force: z
    .boolean()
    .default(false)
    .describe(
      'Override the refuse-to-clobber guard. By default the export ABORTS if it would delete ' +
        'elements/traces present in the committed SSOT JSON but missing from the live graph (stale ' +
        'process / parallel writer) — UNLESS every dropped element/trace is accounted for by this ' +
        'process\'s own audited, applied delete-node/delete-edge/merge-nodes batches since it booted ' +
        '(export-after-own-mutate, CR-GC-296) — that case proceeds without force. Set true only to ' +
        'override a genuinely foreign/stale deletion.',
    ),
});

// -------------------------------------------------------------------------
// Binding
// -------------------------------------------------------------------------

export function bindExportTools(ctx: ToolPort) {
  const { harness, auditLog } = ctx;
  // "Since process start" (CR-GC-296): the version this registry booted at, BEFORE
  // any of ITS OWN writes — bindExportTools runs once, immediately after
  // createToolContext, so this is the exact boundary. Only audited batches ABOVE
  // it were applied by this process (one owner process per repo — no other writer
  // can also be advancing the version concurrently).
  const processStartVersion = ctx.graphVersion();

  // EXPORT tool — the agent-facing re-export sync path (CR-GC-113 over MCP).
  // Serializes the LIVE in-memory graph (full fidelity) — the only place that
  // holds it across the session — to commit-able docs under the repo root.

  const graph_export: MCPTool<typeof GraphExportInputSchema, GraphExportAnswer> = {
    name: 'graph_export',
    description:
      'Re-export the live graph to commit-able docs — the ONE sync path. Writes the canonical ' +
      'docs/graph/<name>.graph.json plus the deterministic docs/views/*.md, and materializes a stub ' +
      'behind any binding that would otherwise point at a phantom path. Take it after authoring, so ' +
      'the next session has a readable SSOT. REFUSES to clobber a foreign or stale drop (its own ' +
      'audited deletes pass without `force`). `unfedMutations` names gate writes that bypassed the ' +
      'tool layer.',
    inputSchema: GraphExportInputSchema,
    // CR-GC-911: hinter jeden laufenden Schreibzug eingereiht. Sonst liest ein Export, der
    // zwischen Gate und Feed-Eintrag läuft (der Auto-Export unter Last), die Marke schon
    // gezählt und den Feed noch leer — und meldet eine Mutation ohne Feed-Eintrag, die es
    // nicht gibt. Der Export ist selbst ein Schreibzug: er setzt die Marke zurück.
    async handler(raw) {
      const input = GraphExportInputSchema.parse(raw);
      return ctx.serializeToolWrite(async () => {
        const graph = harness.getGraph();
        const repoRoot = harness.getRepoRoot();
        const name = input.name ?? harness.getScope().systemId;

        const json = exportGraphJson({ graph });
        // CR-GC-374: the ONE derivation, shared with every reader (reseed, rewind,
        // schema-drift guard) — write and read can no longer drift apart.
        const jsonRel = graphSnapshotRel(name);
        // Containment BEFORE the clobber guards: an escaping target must not even be
        // read/compared, let alone written (CR-GC-255).
        const jsonAbs = assertInRepo(repoRoot, jsonRel);

        // Refuse-to-clobber (parallels scripts/export-graph.mjs guards): a stale
        // long-running server or a parallel writer can hold a graph that is BEHIND
        // the committed SSOT. Blindly overwriting then silently DROPS committed
        // elements/traces (observed: a stale export deleted CR-GC-133). Guard 1:
        // never write an empty graph over a populated SSOT. Guard 2: abort if the
        // export would remove anything the committed file still has, unless `force`.
        if (graph.nodes.length === 0) {
          throw new Error(
            `graph_export refused: live graph has 0 elements — refusing to overwrite ${jsonRel} with an empty graph.`,
          );
        }
        if (!input.force && existsSync(jsonAbs)) {
          const committed = JSON.parse(readFileSync(jsonAbs, 'utf8')) as {
            elements?: Array<{ id: string }>;
            traces?: Array<{ source: string; target: string; type: string }>;
          };
          const liveNodeIds = new Set(graph.nodes.map((n) => n.uid));
          const liveEdgeKeys = new Set(graph.edges.map((e) => `${e.sourceId}>${e.edgeType}>${e.targetId}`));
          const droppedNodes = (committed.elements ?? []).map((e) => e.id).filter((id) => !liveNodeIds.has(id));
          const droppedEdges = (committed.traces ?? [])
            .map((t) => `${t.source}>${t.type}>${t.target}`)
            .filter((k) => !liveEdgeKeys.has(k));
          if (droppedNodes.length || droppedEdges.length) {
            // export-after-own-mutate (CR-GC-296, GVE-Audit F9): the deletions may be
            // exactly what THIS process's own audited, applied batches (delete-node /
            // delete-edge / merge-nodes) already put through the gate since it booted
            // — not a stale-process/parallel-writer accident. Provenance-based, so the
            // caller no longer has to pass a blind force:true for its own work.
            const ownEntries = ((await auditLog.query({})) as AuditEntry[]).filter(
              (e) => (e.graphVersion ?? 0) > processStartVersion,
            );
            const provenance = ownDeletionProvenance(ownEntries);
            if (!isOwnMutateDeletion(droppedNodes, droppedEdges, provenance)) {
              // CR-GC-532: name the traces too, and — when the seed held some back because no
              // pattern admits them (CR-GC-530) — the repair, instead of only "stale process".
              const traceList = droppedEdges.slice(0, 10).map((k) => {
                const [s, t, g] = k.split('>');
                return `${s} -${t}-> ${g}`;
              });
              const heldBack = heldBackTraces(repoRoot, name, graph);
              throw new Error(
                `graph_export refused: would delete ${droppedNodes.length} element(s) + ${droppedEdges.length} trace(s) ` +
                  `present in committed ${jsonRel} but missing from the live graph — likely a stale process or a ` +
                  `parallel sync. Re-seed the live graph from the committed SSOT first, or pass force:true for an ` +
                  `intentional deletion. Dropped elements: ${droppedNodes.slice(0, 10).join(', ')}` +
                  `${droppedNodes.length > 10 ? ` …(+${droppedNodes.length - 10})` : ''}. ` +
                  `Dropped traces: ${traceList.join(', ')}${droppedEdges.length > 10 ? ` …(+${droppedEdges.length - 10})` : ''}.` +
                  (heldBack.length > 0
                    ? ` ${heldBack.length} of them match no trace pattern and were held back at seed — repair: ` +
                      `delete-edge through graph_mutate (model a replacement if needed), then graph_export.`
                    : ''),
              );
            }
          }
        }

        mkdirSync(dirname(jsonAbs), { recursive: true });
        // CR-GC-300: stamp graphVersion at WRITE time (not processStartVersion, which
        // is the boundary this registry booted at) — the state of the graph this file
        // was written from. (Its first reader, the currency of the analysis stamps, is gone
        // with CR-SM-395.) Postprocessing of the unchanged exportGraphJson() output —
        // exportGraphJson() itself stays the byte-identical inverse of importGraph
        // (9 call-sites, exporter.test.ts).
        // Canonical form bleibt erhalten (`null, 2` + trailing newline) — ohne sie
        // schreibt der Stamp die committete SSOT einzeilig um und bricht den
        // Round-Trip-Kontrakt (exporter.test.ts) + den Startup-Drift-Vergleich.
        const jsonWithVersion =
          JSON.stringify({ ...JSON.parse(json), graphVersion: ctx.graphVersion() }, null, 2) + '\n';
        writeFileAtomic(jsonAbs, jsonWithVersion);
        // CR-GC-931: Datei und Store sind jetzt gleich — Stempel fuer den Vergleich beim naechsten Start.
        if (name === harness.getScope().systemId) writeSnapshotStamp({ repoRoot, snapshotRel: jsonRel });

        const views = input.views ?? MARKDOWN_VIEWS;
        const written = views.map((v) => {
          const md = exportMarkdown(graph, v, harness.getGraphcodeConfig().config, name);
          const rel = join('docs', 'views', VIEW_FILENAMES[v]);
          const abs = assertInRepo(repoRoot, rel);
          mkdirSync(dirname(abs), { recursive: true });
          writeFileAtomic(abs, md);
          return { view: v, path: rel, bytes: Buffer.byteLength(md) };
        });

        // Stub materialization: scaffold the artifact behind a binding whose file is
        // ABSENT, so a binding never resolves to a phantom path. Both arms are
        // existence-checked and NEVER overwrite a real file.
        //   TEST   → `it.todo` for a bound testRef (CR-GC-205 Item 4)
        //   SCHEMA → `z.unknown()` export for a bound realRef (BOK-CR-026 §6b)
        const stubs: string[] = [];
        for (const stub of [...renderTestStubs(graph), ...renderSchemaStubs(graph)]) {
          // The renderers already drop a stub whose ref fails TestRefSchema/RealRefSchema
          // (CR-GC-255: `..`/absolute no longer parse) — this is the backstop, not the check.
          const abs = assertInRepo(repoRoot, stub.file);
          if (existsSync(abs)) continue;
          mkdirSync(dirname(abs), { recursive: true });
          writeFileSync(abs, stub.content);
          stubs.push(stub.file);
        }

        // CR-GC-449: die Marke ist der einzige repoRoot-seitige Zähler ANGEWENDETER
        // Gate-Mutationen — vor dem Löschen also die Frage stellen, die sie als
        // einzige beantworten kann: wie viele davon hat der Repo-Feed nie gesehen?
        // (Rohes `harness.mutate()`, Bootstrap, oder eine Session auf einem eigenen
        // Store.) Gemessen, nicht dokumentiert; der Export ist die Stelle, an der es
        // auffällt, weil hier ohnehin Modell und Repo zur Deckung kommen.
        const unfedMutations = countUnfedMutations(repoRoot);
        if (unfedMutations > 0) {
          // stdout ist der MCP-Transport (CR-GC-239-Muster) — die Warnung geht auf stderr.
          console.error(
            `[graphcode] export: ${unfedMutations} applied gate mutation(s) have no entry in the repo's ` +
              `learning feed (.graphcode/${TRAJECTORY_FILE}) — a writer bypassed the tool layer or ran on ` +
              `its own store. The graph is correct; the trajectory is incomplete by that many records.`,
          );
        }

        // CR-GC-217: the committed snapshot now equals the live model — clear the
        // drift marker the gate left on the last mutate() so the pre-commit freshness
        // guard lets the commit through. Only reached after the writes above succeed
        // (a refused export throws before here, leaving the marker set, by design).
        clearExportPending(repoRoot);

        return GraphExportAnswerSchema.parse({
          graphJson: { path: jsonRel, bytes: Buffer.byteLength(jsonWithVersion), nodes: graph.nodes.length, edges: graph.edges.length },
          views: written,
          stubs,
          ...(unfedMutations > 0 ? { unfedMutations } : {}),
        });
      });
    },
  };

  return { graph_export } satisfies MCPToolRegistry;
}
