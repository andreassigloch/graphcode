/**
 * sysml-verbs.ts — `graphcode render sysml` und `graphcode import-sysml <datei> [--apply]` (CR-GC-1084).
 *
 * Der Export und der Import selbst stehen in `@sigloch/sysml` (CR-SM-471, Abbildung nach CR-GC-1076). Hier
 * stehen nur die Verben: Harness oeffnen, Graph lesen, Datei schreiben bzw. das Fehlende durchs Gate geben.
 *
 * `render sysml` schreibt `docs/views/<name>.sysml` und nichts in den Graphen. `import-sysml` legt nur an,
 * was im Graphen fehlt — Knoten nach uid, Kanten nach Quelle, Typ und Ziel —, aendert und loescht nichts und
 * ist nie ein Reseed. Ohne `--apply` faehrt es den Trockenlauf; geschrieben wird ueber `graph_mutate` der
 * Tool-Schicht (Audit, Feed), danach `graph_export`. Harness-Lifecycle wie `executeImportCode`.
 *
 * @author andreas@siglochconsulting
 */
import { mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { z } from 'zod/v4';
import { BefundSchema, exportiereSysml, importiereSysml, NichtExportiertSchema, type ImportErgebnis } from '@sigloch/sysml';
import type { MutateCommand } from '@sigloch/contracts/harness';
import { commandsToFormatE, toExportedGraph, type Graph } from '@sigloch/graph-api-core';
import { createHarness } from './create-harness.js';
import { GraphMutateAnswerSchema } from './mutate-answer.js';
import { bindToolsWithContext } from './mcp-tools.js';
import { deriveMemberName } from './mcp-server.js';

/** Der Aufruf von `render sysml` aus dem CLI-Dispatch (SCHEMA-render-sysml-optionen). */
export const RenderSysmlOptionenSchema = z.strictObject({
  repoRoot: z.string().min(1),
  /** Zielpfad relativ zum Repo; ohne ihn `docs/views/<name>.sysml`. */
  out: z.string().min(1).optional(),
});
export type RenderSysmlOptionen = z.input<typeof RenderSysmlOptionenSchema>;

/** Der Aufruf von `import-sysml` aus dem CLI-Dispatch (SCHEMA-import-sysml-optionen). */
export const ImportSysmlOptionenSchema = z.strictObject({
  repoRoot: z.string().min(1),
  /** Die SysML-Datei, relativ zum Repo oder absolut. */
  datei: z.string().min(1),
  /** true schreibt; ohne ihn Trockenlauf. */
  apply: z.boolean().optional(),
});
export type ImportSysmlOptionen = z.input<typeof ImportSysmlOptionenSchema>;

/** Die Zusammenfassung von `render sysml` (SCHEMA-render-sysml-summary). */
export const RenderSysmlSummarySchema = z.object({
  /** Absoluter Pfad der geschriebenen Datei. */
  out: z.string().min(1),
  bytes: z.number().int().nonnegative(),
  /** Jedes Element, das der Export nicht schreibt, mit Grund. */
  nichtExportiert: z.array(NichtExportiertSchema),
});
export type RenderSysmlSummary = z.infer<typeof RenderSysmlSummarySchema>;

/** Die Zusammenfassung von `import-sysml` (SCHEMA-import-sysml-summary). */
export const ImportSysmlSummarySchema = z.object({
  /** Absoluter Pfad der gelesenen Datei. */
  datei: z.string().min(1),
  /** true nur mit `--apply` und angenommenem Batch. */
  applied: z.boolean(),
  /** Was im Graphen fehlte und angelegt wird bzw. wurde. */
  neu: z.object({ knoten: z.number().int().nonnegative(), kanten: z.number().int().nonnegative() }),
  /** Was der Import nicht abbildet. */
  befunde: z.array(BefundSchema),
  /** Urteil des Gates; null, wenn nichts fehlte und das Gate nicht gefragt wurde. */
  gate: z
    .object({
      success: z.boolean(),
      violations: z.array(z.object({ ruleId: z.string(), severity: z.string(), message: z.string() })),
    })
    .nullable(),
  graphVersionVorher: z.number().int().nonnegative(),
  graphVersionNachher: z.number().int().nonnegative(),
  /** Pfad des Snapshots nach `--apply`. */
  exportPath: z.string().optional(),
});
export type ImportSysmlSummary = z.infer<typeof ImportSysmlSummarySchema>;

type Harness = Awaited<ReturnType<typeof createHarness>>;

/** Harness auf repoRoot oeffnen, leeren Store aus dem Snapshot fuellen, `fn` fahren, Store immer schliessen. */
async function mitHarness<T>(repoRoot: string, fn: (h: Harness, member: string) => Promise<T>): Promise<T> {
  const member = deriveMemberName(repoRoot);
  const harness = await createHarness({ repoRoot, scope: { workspaceId: member, systemId: member } });
  await harness.initialize();
  try {
    if (harness.getGraph().nodes.length === 0) {
      try {
        await harness.seedFromJson(); // Paritaet zu `graphcode mcp`: seed-on-empty
      } catch {
        // frisches Repo ohne committeten Graphen — der leere Stand
      }
    }
    return await fn(harness, member);
  } finally {
    await harness.close();
  }
}

export async function executeRenderSysml(optionen: RenderSysmlOptionen): Promise<RenderSysmlSummary> {
  const opts = RenderSysmlOptionenSchema.parse(optionen);
  const ergebnis = await mitHarness(opts.repoRoot, async (harness) => exportiereSysml(toExportedGraph(harness.getGraph())));
  const out = resolve(opts.repoRoot, opts.out ?? join('docs', 'views', `${deriveMemberName(opts.repoRoot)}.sysml`));
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, ergebnis.text);
  const summary = { out, bytes: statSync(out).size, nichtExportiert: ergebnis.nichtExportiert };
  // Die Zusammenfassung quert die Grenze zur CLI — der Erzeuger prueft sie (RC-04), zurueck geht das Original.
  RenderSysmlSummarySchema.parse(summary);
  return summary;
}

/** Die Kommandos fuer alles, was der Import liefert und der Graph nicht hat. Aendert und loescht nichts. */
export function fehlendeKommandos(bestand: Graph, importiert: ImportErgebnis['graph']): MutateCommand[] {
  const uids = new Set(bestand.nodes.map((n) => n.uid));
  const kante = (q: string, typ: string, z: string): string => `${q} ${typ} ${z}`;
  const kanten = new Set(bestand.edges.map((e) => kante(e.sourceId, e.edgeType, e.targetId)));
  const knoten = importiert.elements
    .filter((e) => !uids.has(e.id))
    .map((e) => ({
      op: 'add-node' as const,
      node: {
        uid: e.id,
        type: e.type,
        name: e.name ?? e.id,
        description: e.description ?? '',
        attributes: {
          ...(e.attributes ?? {}),
          ...(e.status !== undefined ? { status: e.status } : {}),
          ...(e.kinds !== undefined ? { kinds: e.kinds } : {}),
          ...(e.method !== undefined ? { method: e.method } : {}),
        },
      },
    }));
  const neueKanten = importiert.traces
    .filter((t) => !kanten.has(kante(t.source, t.type, t.target)))
    .map((t) => ({
      op: 'add-edge' as const,
      edge: {
        sourceId: t.source,
        targetId: t.target,
        edgeType: t.type,
        attributes: {
          ...(t.attributes ?? {}),
          ...(t.label !== undefined ? { label: t.label } : {}),
          ...(t.weight !== undefined ? { weight: t.weight } : {}),
        },
      },
    }));
  return [...knoten, ...neueKanten] as MutateCommand[];
}

export async function executeImportSysml(optionen: ImportSysmlOptionen): Promise<ImportSysmlSummary> {
  const opts = ImportSysmlOptionenSchema.parse(optionen);
  const datei = resolve(opts.repoRoot, opts.datei);
  let text: string;
  try {
    text = readFileSync(datei, 'utf8');
  } catch (err) {
    throw new Error(`graphcode import-sysml: ${datei} nicht lesbar: ${err instanceof Error ? err.message : String(err)}`);
  }
  const ergebnis = importiereSysml(text);
  const apply = opts.apply === true;

  return mitHarness(opts.repoRoot, async (harness) => {
    const bestand = harness.getGraph();
    const kommandos = fehlendeKommandos(bestand, ergebnis.graph);
    const neu = {
      knoten: kommandos.filter((k) => k.op === 'add-node').length,
      kanten: kommandos.filter((k) => k.op === 'add-edge').length,
    };
    const { registry, ctx } = bindToolsWithContext(harness);
    const vorher = ctx.graphVersion();
    let gate: ImportSysmlSummary['gate'] = null;
    let exportPath: string | undefined;
    if (kommandos.length > 0) {
      // Der Typ einer Kante zwischen bestehenden Knoten kommt aus dem Bestand, der eines neuen Knotens aus dem Batch.
      const typ = new Map([...bestand.nodes.map((n) => [n.uid, n.type] as const), ...ergebnis.graph.elements.map((e) => [e.id, e.type] as const)]);
      const antwort = GraphMutateAnswerSchema.parse(
        await registry['graph_mutate'].handler({
          formatE: commandsToFormatE(kommandos, (uid) => typ.get(uid)),
          consumerId: 'import-sysml',
          dryRun: !apply,
          violations: 'full',
        }),
      );
      gate = {
        success: antwort.success,
        violations: antwort.violations.map((v) => ({ ruleId: v.ruleId, severity: v.severity, message: v.message })),
      };
      if (apply && antwort.success) {
        const exported = (await registry['graph_export'].handler({})) as { graphJson?: { path?: string } };
        exportPath = exported.graphJson?.path;
      }
    }
    const summary = {
      datei,
      applied: apply && gate?.success === true,
      neu,
      befunde: ergebnis.befunde,
      gate,
      graphVersionVorher: vorher,
      graphVersionNachher: ctx.graphVersion(),
      ...(exportPath !== undefined ? { exportPath } : {}),
    };
    ImportSysmlSummarySchema.parse(summary);
    return summary;
  });
}
