/**
 * mcp-tools.ts — MCP Tool Registry for graphcode (MOD-mcp-tools).
 *
 * Realizes:
 *   - REQ-mcp-tool-registry    : read/write/rules/audit/query tools
 *   - REQ-mcp-gate-symmetry    : graph_mutate delegates to harness.mutate() — identical semantics (L2)
 *   - REQ-query-precision      : graph_impact returns exact blast-radius as Format-E slice, no full dump
 *   - REQ-subgraph-slicing     : sub-graph slice is the context primitive
 *   - REQ-progressive-expansion: graph_expand deepens via in-memory re-traversal (no originals store)
 *   - REQ-audit-trail          : audit_trail / audit_stats over InMemoryAuditLog
 *   - REQ-single-transport     : NO HTTP server added — stdio transport wiring is the MCP host's job.
 *
 * COMPOSITION ROOT (CR-GC-256). The tools themselves live in one module per group:
 *   - `tools/read.ts`   — graph_elements / get_node / get_edges / impact / expand / context
 *   - `tools/write.ts`  — graph_mutate / merge / reseed (all gated)
 *   - `tools/report.ts` — rules / audit / readiness / tests / help / authoring
 *   - `tools/export.ts` — graph_export (+ the assertInRepo containment guard, CR-GC-255)
 *   - `tools/suggest.ts`— graph_suggest (se-optimizer binding, dryRun-Verdict, CR-GC-273)
 * Each is bound against ONE `ToolContext` (`tool-context.ts`), which owns the shared state
 * whose invariants require a single instance: the monotone `graphVersion` and the write
 * chain that keeps OCC-check + gate + audit-record atomic. This file adds no behaviour —
 * it creates that context and merges the four groups.
 *
 * Usage: const registry = bindToolsToHarness({ harness, auditLog });
 *        // Then hand the registry to your MCP stdio server (out of scope here).
 *
 * @author andreas@siglochconsulting
 */

import { z } from 'zod/v4';
import type { AuditLog } from '@sigloch/graph-api-core';
import { AuditLogSchema } from './tool-context-contract.js';
import { HarnessHandle } from '../kernel/harness-handle-contract.js';
import { MCPToolRegistrySchema, type CallableRegistry, type MCPToolRegistry } from '../kernel/tool-contract.js';
import { GraphCodeHarness } from '../kernel/harness.js';
import { createToolContext, type ToolContext } from './tool-context.js';
import { bindReadTools } from './read.js';
import { bindWriteTools } from './write.js';
import { bindGraphReadiness, bindGraphTests, bindRulesGetViolations } from '../projections/report.js';
import { bindGraphAuthoringGuide, bindGraphHelp } from '../projections/report-help.js';
import { bindAuditTools } from './audit.js';
import { bindGraphExport } from '../projections/export.js';
import { bindGraphGenerate, bindGraphSuggest, batchFor, type GraphSuggestResult } from '../loop/suggest.js';
import { bindGraphMetrics } from '../projections/metrics.js';
import { bindGraphTestIngest, bindGraphTestReport } from '../projections/testreport.js';
import { bindImportDocTools } from './import-doc-tool.js';
import { bindGraphSicht } from '../projections/sicht-werkzeug.js';

// ---------------------------------------------------------------------------
// Public types
// ---------------------------------------------------------------------------

// ---------------------------------------------------------------------------
// Consultation tracking (CR-GC-434)
// ---------------------------------------------------------------------------

/**
 * Tools whose calls are NOT consultation: the gated writes (they ARE the mutation
 * the stamps describe, incl. graph_test_ingest) and graph_export (a file
 * materialization, not steering input). Exported so CLAUDE.md's ToolSearch line can be checked
 * to load readers only (CR-GC-638).
 */
export const NON_CONSULTING_TOOLS = new Set([
  'graph_mutate',
  'graph_merge',
  'graph_reseed',
  'graph_test_ingest',
  'graph_export',
]);

/**
 * Wrap every READ tool so a completed call notes its NAME on the context
 * (CR-GC-434 `consultedTools` — names only, no payload, no second audit surface).
 * ONE wrapping point for all groups instead of per-tool edits; a throwing handler
 * delivered nothing and is not noted. graph_suggest additionally registers the
 * template edits it DELIVERED, the identity set `editSource` matches against —
 * closing exactly the CR-GC-432 gap "ob das Template benutzt wurde, ist nirgends
 * gestempelt".
 */
function withConsultationTracking<R extends MCPToolRegistry>(registry: R, ctx: ToolContext): R {
  const wrapped: MCPToolRegistry = {};
  for (const [name, tool] of Object.entries(registry)) {
    if (NON_CONSULTING_TOOLS.has(name)) {
      wrapped[name] = tool;
      continue;
    }
    wrapped[name] = {
      ...tool,
      async handler(input: unknown) {
        const out = await tool.handler(input);
        ctx.noteConsulted(name);
        if (name === 'graph_suggest') {
          // CR-GC-696C: the delivered template is the BATCH the edit means (add-node, retires,
          // merges included) — the same `batchFor` the dryRun judged, not the mirrored edge.
          const { suggestions } = out as GraphSuggestResult;
          ctx.noteTemplateEdits(
            (suggestions ?? []).flatMap((s) => (s.edit ? batchFor({ edit: s.edit }) : [])),
          );
        }
        return out;
      },
    };
  }
  // Gleiche Namen, gleiche Schemata, gleiche Ergebnistypen — nur der Handler ist umhuellt.
  return wrapped as R;
}

/**
 * Die EINE Eingangspruefung jedes Werkzeugs (CR-GC-866): jeder Aufruf geht durch das Schema
 * des Werkzeugs, bevor der Handler ihn sieht — Defaults gesetzt, Ungueltiges abgewiesen.
 *
 * Geparst wurde vorher an zwei Grenzen, im MCP-Server und am Host-Socket. Wer `handler()`
 * direkt rief (import-code, der Auto-Export, jeder Test), bekam die Eingabe roh:
 * `graph_elements({})` lieferte alle Knoten statt der Default-Grenze 100. Jetzt parst das
 * Register selbst, und die Grenzen reichen nur noch durch.
 */
function withInputParsing<R extends MCPToolRegistry>(registry: R): CallableRegistry<R> {
  return Object.fromEntries(
    Object.entries(registry).map(([name, tool]) => [
      name,
      { ...tool, handler: async (input: unknown) => tool.handler(tool.inputSchema.parse(input ?? {})) },
    ]),
  ) as CallableRegistry<R>;
}

/**
 * Das Register mit dem Typ jedes Werkzeugs: Name, Eingabe, Ergebnis (CR-GC-868).
 *
 * `MCPToolRegistry` (`Record<string, MCPTool<any, any>>`) bleibt die Sicht fuer den, der Werkzeuge
 * nur aufzaehlt und weiterreicht — MCP-Server, Socket, Proxy. Wer ein Werkzeug beim Namen ruft und
 * das Ergebnis liest, bekommt hier den echten Typ statt `any`: der Compiler sieht, ob es das
 * Werkzeug gibt, welche Eingabe es nimmt und was das Ergebnis traegt.
 */
export type ToolRegistry = ReturnType<typeof bindToolsWithContext>['registry'];

// ---------------------------------------------------------------------------
// Factory
// ---------------------------------------------------------------------------

/**
 * Bind all MCP tools to a live `GraphCodeHarness` instance.
 * Optionally pass an existing `AuditLog`; defaults to the durable `FileOperationsLog`
 * beside the store — that default lives in `createToolContext`, exactly once.
 *
 * Returns a `ToolRegistry` — every tool with its own input and result type, and still an
 * `MCPToolRegistry`, the named map a MCP stdio host can enumerate and dispatch. The stdio server itself is the host's concern (single-
 * transport constraint: no HTTP added here).
 */
/**
 * Bind the registry AND hand back the context behind it (CR-GC-354).
 *
 * The registry alone cannot carry provenance: `setOrigin` is deliberately out of band, so
 * a caller that knows the model and the prompt — the prompt hook (CR-GC-356) — needs
 * the context itself. Exposing it as an extra registry key
 * would leak a non-tool into every registry enumeration (`tests/mcp.symmetry.test.ts`),
 * hence a second VIEW on the same single binding, never a second binding.
 */
export function bindToolsWithContext(
  harness: GraphCodeHarness,
  auditLog?: AuditLog,
  opts?: {
    ownerPid?: string | null;
    template?: boolean;
  },
) {
  // Exactly one context per registry — the whole reason the groups take `ctx`
  // instead of `(harness, auditLog)` (CR-GC-256 Decision §1).
  const ctx = createToolContext({ harness, auditLog, ...opts });

  // CR-GC-434: one wrapping point for consultedTools/template-edit capture —
  // the groups stay unchanged, the registry surface (names/schemas) is identical.
  // CR-GC-547: der Vertrag wird HIER geprueft, nicht von einem Aufrufer, der es koennte.
  // Acht Fabriken legen ihre Werkzeuge in EIN Register; bis hierher hielt es nur der
  // Compiler, und der sieht nichts, was durch `Record<string, MCPTool<any, any>>` kommt.
  // Ein Werkzeug ohne `handler` oder mit einem `inputSchema`, das keins ist, fiele sonst
  // erst beim Aufruf auf — im Agenten. `parse`, nicht `safeParse`: ein kaputtes Register
  // ist kein Zustand, in dem der Host weiterlaufen soll.
  const registry = withConsultationTracking(
    withInputParsing({
      ...bindReadTools(ctx),
      ...bindWriteTools(ctx),
      rules_get_violations: bindRulesGetViolations(ctx),
      graph_readiness: bindGraphReadiness(ctx),
      graph_tests: bindGraphTests(ctx),
      graph_help: bindGraphHelp(),
      graph_authoring_guide: bindGraphAuthoringGuide(),
      ...bindAuditTools(ctx),
      graph_export: bindGraphExport(ctx),
      graph_suggest: bindGraphSuggest(ctx),
      graph_generate: bindGraphGenerate(ctx),
      graph_metrics: bindGraphMetrics(ctx),
      graph_test_ingest: bindGraphTestIngest(ctx),
      graph_test_report: bindGraphTestReport(ctx),
      ...bindImportDocTools(ctx),
      graph_sicht: bindGraphSicht(ctx),
    }),
    ctx,
  );
  MCPToolRegistrySchema.parse(registry);
  return { ctx, registry };
}

/** Die Anfrage an `bindToolsToHarness` (SCHEMA-bind-tools-anfrage, CR-GC-1261). */
export const BindToolsAnfrageSchema = z.object({
  harness: HarnessHandle,
  /** Operations-Log; Vorgabe: die Datei neben dem Store. Tests reichen eins im Speicher herein. */
  auditLog: AuditLogSchema.optional(),
  /** Vorlage des Proxys: bindet die Werkzeuge, ohne ein Glied des Griffs zu lesen. */
  template: z.boolean().optional(),
});

/**
 * Der Griff ist die Oberflaeche aus `HarnessHandle` (CR-GC-1245); dass dahinter der echte Harness steht,
 * prueft `instanceof`. Kein `parse`: der Host-Shim bindet eine Vorlage, deren Mitglieder niemand lesen darf.
 */
export function bindToolsToHarness({ harness, auditLog, template }: z.infer<typeof BindToolsAnfrageSchema>): ToolRegistry {
  if (!(harness instanceof GraphCodeHarness)) throw new Error('[bindToolsToHarness] harness is not a GraphCodeHarness');
  return bindToolsWithContext(harness, auditLog, { template }).registry;
}


