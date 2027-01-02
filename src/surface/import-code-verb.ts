/**
 * import-code-verb.ts — `graphcode import-code [dir]` (CR-GC-298).
 *
 * Deterministischer Code-Repo-Import: TS-Dateien → graphifys
 * `extractCodeRepoPipeline` (Tree-sitter, kein LLM) → FUNC/MOD/FLOW+SCHEMA
 * durchs Apply-Gate. Semantik ist RESEED der CODE-HERKUNFT, nie Merge:
 * automatisches Backup des bestehenden Graphen, dann EIN mutate()-Batch, nach
 * dem die Topologie der importierten Knoten (`attributes.origin === 'import-code'`)
 * exakt der Extraktion entspricht (Stale-Knoten/-Kanten geloescht, Rest
 * upsertet) — gleicher Repo-Stand ergibt denselben Code-Graphen, Leichen nach
 * Refactorings sind unmoeglich. Der handgeschriebene Warum-/Wie-Baum (SYS, UC,
 * REQ, ACTOR, Design-FUNC/FLOW/TEST, … samt Kanten) ist nicht Gegenstand des
 * Imports und ueberlebt ihn (CR-GC-527). Wechselt der Slicer die uid eines Knotens und nennt
 * die alte als `candidateId`, benennt der Batch per merge-nodes um, statt zu loeschen und neu
 * anzulegen — Handkanten und Handattribute bleiben (CR-GC-856). Bewusst NICHT
 * `harness.reseed()` (dessen Kontrakt ist „Store ← committetes SSOT", am Gate
 * vorbei) — Gate-only-writes gilt auch hier.
 *
 * Den Store öffnet, füllt und schließt `mitHarness` (mit-harness.ts).
 *
 * @author andreas@siglochconsulting
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { z } from 'zod/v4';
import {
  extractCodeRepoPipeline,
  ImportResultSchema,
  McpConsumerGate,
  type CodeRepoFile,
  type GateViolation,
  type MutateTransportResult,
} from '@sigloch/graphify';
import type { MutateCommand } from '@sigloch/contracts/harness';
import { commandsToFormatE, type Graph } from '@sigloch/graph-api-core';
import type { GraphCodeHarness } from '../kernel/harness.js';
import { mitHarness } from './mit-harness.js';
import { GraphMutateAnswerSchema } from './mutate-answer.js';
import { createToolContext, type ToolContext } from './tool-context.js';
import { bindGraphExport } from '../projections/export.js';
import { mutiereAmGate } from './write.js';
import { deriveMemberName } from './mcp-server.js';
import { exportGraphJson } from '../projections/exporter.js';

/**
 * Herkunfts-Markierung des Code-Imports (CR-GC-527, ITEM-2026-074, Leitlinie S1/S2): jeder
 * Knoten, den dieser Verb anlegt, traegt `attributes.origin = 'import-code'`; nur so markierte
 * Knoten BESITZT der Import, nur sie unterliegen dem Reseed. Bewusst KEINE Typmenge
 * (FUNC/MOD/FLOW/SCHEMA/TEST): ein governter Warum-Baum traegt handgeschriebene FLOW
 * (UC-02: ACTOR -io-> FLOW -io-> FUNC), TEST (R-01) und Design-FUNC — per Typ geloescht
 * fuehrte jeder Reseed neue Errors ein und das Gate blockte den Import. Kein contracts-
 * Schema betroffen: `attributes` ist ein freier Record (CR-GC-524). Knoten aus Importen
 * VOR diesem CR tragen die Marke nicht und werden erst nach ihrem naechsten Wiederfund
 * gestempelt (Upsert merged Attribute) — siehe CR-GC-527 §3.
 */
const CODE_ORIGIN = 'import-code';

/** Verzeichnisse, die nie Quell-Code des Repos sind (Dot-Dirs sind separat ausgeschlossen). */
const SKIP_DIRS = new Set(['node_modules', 'dist', 'build', 'coverage']);

/**
 * Alle `.ts`/`.tsx` unter `dir`, Pfade relativ zu `dir` (posix). Dot-Dirs
 * (.git, .graphcode, .claude, …), node_modules/dist und `.d.ts` sind raus —
 * Deklarationen tragen keine Implementierung, sie würden nur Phantom-MODs erzeugen.
 */
export function discoverTsFiles(dir: string): CodeRepoFile[] {
  const files: CodeRepoFile[] = [];
  const walk = (abs: string): void => {
    for (const entry of readdirSync(abs, { withFileTypes: true })) {
      if (entry.name.startsWith('.') || SKIP_DIRS.has(entry.name)) continue;
      const child = join(abs, entry.name);
      if (entry.isDirectory()) {
        walk(child);
      } else if (/\.tsx?$/.test(entry.name) && !entry.name.endsWith('.d.ts')) {
        files.push({
          path: relative(dir, child).split('\\').join('/'),
          content: readFileSync(child, 'utf8'),
        });
      }
    }
  };
  walk(dir);
  return files.sort((a, b) => a.path.localeCompare(b.path));
}

/**
 * Die Zusammenfassung eines Code-Imports, die `executeImportCode` an die CLI gibt (SCHEMA-import-summary,
 * CR-GC-986). Status und Befunde kommen aus dem Ergebnis des Import-Gates von graphify, nicht nachgebaut.
 */
export const ImportCodeSummarySchema = z.object({
  /** Anzahl gescannter Quelldateien; ohne Datei bricht der Import vorher ab. */
  files: z.number().int().positive(),
  /** Extrahierte Kandidaten je Element-Typ (vor dem Gate). */
  extracted: z.record(z.string(), z.number().int().positive()),
  /** Gate-Verdict der Pipeline (graphify ImportResult-Kern). */
  status: ImportResultSchema.shape.status,
  applied: z.object({ nodes: z.number().int().nonnegative(), edges: z.number().int().nonnegative() }),
  violations: ImportResultSchema.shape.violations.unwrap(),
  /** Repo-relativer Pfad des Pre-Import-Backups (fehlt beim Erstlauf auf leerem Graph). */
  backupPath: z.string().min(1).optional(),
  /** Repo-relativer Pfad des committeten Graph-Exports. */
  exportPath: z.string().min(1).optional(),
  /** Export verweigert/fehlgeschlagen — Import-Ergebnis bleibt trotzdem erhalten. */
  exportError: z.string().min(1).optional(),
});
export type ImportCodeSummary = z.infer<typeof ImportCodeSummarySchema>;

/** Der Auftrag an `executeImportCode` (SCHEMA-import-code-anfrage, CR-GC-1244). */
export const ImportCodeAnfrageSchema = z.strictObject({
  repoRoot: z.string(),
  /** Scan-Wurzel (Default repoRoot). */
  dir: z.string().optional(),
  /** Test-Injektion — Produktion liest per discoverTsFiles vom Disk. */
  files: z.array(z.object({ path: z.string(), content: z.string() })).optional(),
  /** Wohin die Fortschrittszeilen gehen. */
  trace: z.function({ input: [z.string()], output: z.void() }).optional(),
});

/**
 * Ein vollständiger `graphcode import-code`: Harness auf repoRoot (gleiche
 * Election wie `graphcode mcp` — Store belegt ⇒ StoreOwnershipError an den
 * Caller), Backup → Reseed-Batch durchs Gate → graph_export. Der Store-Lock
 * wird IMMER freigegeben.
 */
export async function executeImportCode(anfrage: z.infer<typeof ImportCodeAnfrageSchema>): Promise<ImportCodeSummary> {
  const trace = anfrage.trace ?? (() => {});
  const { repoRoot, dir, files: vorgegeben } = ImportCodeAnfrageSchema.parse(anfrage);
  const scanDir = dir ? resolve(repoRoot, dir) : repoRoot;
  const files = vorgegeben ?? discoverTsFiles(scanDir);
  if (files.length === 0) {
    throw new Error(`graphcode import-code: keine .ts/.tsx-Dateien unter ${scanDir}.`);
  }

  const member = deriveMemberName(repoRoot);
  // Erstlauf in einem frischen Repo: der Store bleibt leer, es gibt nichts zu sichern.
  const arbeit = async (harness: GraphCodeHarness): Promise<ImportCodeSummary> => {
    // 1. Backup VOR jeder Änderung — der Recovery-Pfad (Entscheidung 2026-08-05).
    const prev = harness.getGraph();
    let backupPath: string | undefined;
    if (prev.nodes.length > 0) {
      const ts = new Date().toISOString().replace(/[:.]/g, '-');
      backupPath = join('.graphcode', 'backup', `graph-${ts}.json`);
      const abs = join(repoRoot, backupPath);
      mkdirSync(dirname(abs), { recursive: true });
      writeFileSync(abs, exportGraphJson({ graph: prev }));
      trace(`backup: ${backupPath} (${prev.nodes.length} nodes, ${prev.edges.length} edges)`);
    }

    // 2. Reseed-Batch: EIN atomarer Gate-Durchlauf (blockt: nichts passiert, der
    //    alte Graph bleibt stehen). Geloescht wird nur, was der Import BESITZT
    //    (origin-Stempel) und NICHT wieder anlegt: persist() schreibt deletes LAST, delete+add derselben
    //    uid in einem Batch wuerde den Store-Knoten nach dem Upsert wieder
    //    entfernen (Store weicht von Memory ab). Wiederkehrende uids werden
    //    upsertet, die Topologie spiegelt trotzdem exakt die Extraktion;
    //    Gate-Bindings (codeRef) auf unveraenderten Funktionen ueberleben.
    const ctx = createToolContext({ harness });
    const exportWerkzeug = bindGraphExport(ctx); // vor dem Batch: ab hier zählen die eigenen Löschungen (CR-GC-296)
    const transport = reseedTransport(prev, ctx, member);

    const result = await extractCodeRepoPipeline(files, { gate: new McpConsumerGate(transport) });

    const extracted: Record<string, number> = {};
    for (const n of result.typed.nodes) extracted[n.type] = (extracted[n.type] ?? 0) + 1;
    trace(
      `extracted: ${files.length} files → ` +
        Object.entries(extracted)
          .map(([t, c]) => `${c} ${t}`)
          .join(', '),
    );

    // 3. Committen: graph_export ist der kanonische Sync-Pfad (Parität zu executeRun);
    //    ein verweigerter Export (z.B. geblockter Import auf leerem Store) ist ein
    //    berichtetes Ergebnis, kein Crash.
    let exportPath: string | undefined;
    let exportError: string | undefined;
    try {
      const exported = await exportWerkzeug.handler({ force: false });
      exportPath = exported.graphJson.path;
    } catch (err) {
      exportError = err instanceof Error ? err.message : String(err);
    }

    const summary = {
      files: files.length,
      extracted,
      status: result.imported.status,
      applied: { nodes: result.imported.appliedNodesCount, edges: result.imported.appliedEdgesCount },
      violations: result.imported.violations ?? [],
      backupPath,
      exportPath,
      exportError,
    };
    // CR-GC-986: die Zusammenfassung quert die Grenze zur CLI — der Erzeuger prueft sie (RC-04), zurueck geht das Original.
    ImportCodeSummarySchema.parse(summary);
    return summary;
  };
  let summary!: ImportCodeSummary; // mitHarness fährt die Arbeit zu Ende oder wirft
  await mitHarness({ repoRoot, fn: async (harness) => { summary = await arbeit(harness); } });
  return summary;
}

/**
 * Der Reseed-Transport (CR-GC-298/527): bekommt die Kommandos der Extraktion und schickt EINEN
 * Batch durchs Gate — Stempel, Stale-Knoten/-Kanten, SYS-Anker. `prev` ist der Bestand vor dem
 * Import. Exportiert, damit der Test den Batch auf einem echten Store fährt (CR-GC-856).
 */
export function reseedTransport(
  prev: Graph,
  ctx: ToolContext,
  member: string,
): (commands: unknown[]) => Promise<MutateTransportResult> {
  const edgeKey = (e: { sourceId: string; targetId: string; edgeType: string }): string =>
    `${e.sourceId} ${e.edgeType} ${e.targetId}`;
  return async (commands: unknown[]): Promise<MutateTransportResult> => {
    const geliefert = commands as Array<
      | { op: 'add-node'; node: { uid: string; attributes?: Record<string, unknown> } }
      | { op: 'add-edge'; edge: { sourceId: string; targetId: string; edgeType: string } }
    >;
    // CR-GC-856: alte uid → neue uid über candidateId. Der neue Knoten übernimmt die Attribute
    // des alten (Handattribute überleben), merge-nodes hängt dessen Kanten um.
    const umbenannt = umbenennungen(
      prev.nodes,
      geliefert.flatMap((c) => (c.op === 'add-node' ? [c.node] : [])),
    );
    const altVon = new Map([...umbenannt].map(([alt, neu]) => [neu, alt]));
    const byUid = new Map(prev.nodes.map((n) => [n.uid, n]));
    const neueUid = (uid: string): string => umbenannt.get(uid) ?? uid;
    // CR-GC-527: jeder importierte Knoten wird als solcher gestempelt — die Marke IST
    // die Herkunft, die der Stale-Filter unten liest.
    const cmds = geliefert.map((c) => {
      if (c.op !== 'add-node') return c;
      const alt = altVon.has(c.node.uid) ? byUid.get(altVon.get(c.node.uid)!)?.attributes : undefined;
      return { ...c, node: { ...c.node, attributes: { ...(alt ?? {}), ...(c.node.attributes ?? {}), origin: CODE_ORIGIN } } };
    });
    const incomingNodes = new Set(cmds.filter((c) => c.op === 'add-node').map((c) => c.node.uid));
    const incomingEdges = new Set(cmds.filter((c) => c.op === 'add-edge').map((c) => edgeKey(c.edge)));
    // CR-GC-527: stale ist nur, was der Import besitzt (origin-Stempel) und nicht wieder
    // liefert. Damit ueberleben der SYS-Anker (CR-GC-302: Intention + analysisFreshness-
    // Stamps, sonst fallen AF-01..05 in die Vacuous-Exemption) UND der handgeschriebene
    // Warum-/Wie-Baum — die Extraktion liefert keinen davon je mit.
    // CR-GC-856: ohne Stempel belegt die Zuordnung über candidateId die Herkunft.
    const owned = new Set([
      ...prev.nodes.filter((n) => n.attributes?.['origin'] === CODE_ORIGIN).map((n) => n.uid),
      ...umbenannt.keys(),
    ]);
    const codeOwned = (uid: string): boolean => owned.has(uid);
    const staleNodes = prev.nodes.filter((n) => codeOwned(n.uid) && !incomingNodes.has(n.uid) && !umbenannt.has(n.uid));
    const staleNodeUids = new Set(staleNodes.map((n) => n.uid));
    // Kanten an geloeschten Knoten raeumt delete-node selbst ab; nur ueberlebende
    // Endpunkte mit weggefallener Kante brauchen ein explizites delete-edge — und nur
    // zwischen ZWEI Code-Knoten (allocate/io/relation/compose gehoeren dem Import). Eine
    // Kante mit handgeschriebenem Endpunkt (REQ<-satisfy-FUNC, SYS-compose->MOD) bleibt.
    // Verglichen wird unter den neuen uids: eine Kante, die der Import umbenannt wieder liefert,
    // ist nicht stale — merge-nodes hängt sie um.
    const staleEdges = prev.edges.filter(
      (e) =>
        !incomingEdges.has(edgeKey({ ...e, sourceId: neueUid(e.sourceId), targetId: neueUid(e.targetId) })) &&
        !staleNodeUids.has(e.sourceId) &&
        !staleNodeUids.has(e.targetId) &&
        codeOwned(e.sourceId) &&
        codeOwned(e.targetId),
    );
    // CR-GC-302: fehlt der Anker ganz (frisches Repo, reiner Code-Import), legt ihn
    // der Batch an — durchs Gate, im selben atomaren Durchlauf, auditiert als
    // consumerId `import-code`. Nur wenn WEDER der Bestand NOCH die Extraktion ein
    // SYS traegt: kein Overwrite, und nie delete+add derselben uid in einem Batch
    // (persist schreibt deletes zuletzt — der Store wuerde vom Speicher abweichen).
    const hasSys =
      prev.nodes.some((n) => n.type === 'SYS') ||
      cmds.some((c) => c.op === 'add-node' && c.node.uid.startsWith('SYS-'));
    const ensureSys = hasSys
      ? []
      : [
          {
            op: 'add-node',
            node: {
              uid: `SYS-${member}`,
              type: 'SYS',
              name: member,
              description: '',
              attributes: { status: 'draft' },
            },
          },
        ];
    const batch = [
      ...staleNodes.map((n) => ({ op: 'delete-node', uid: n.uid })),
      ...staleEdges.map((e) => ({
        op: 'delete-edge',
        edge: { sourceId: e.sourceId, targetId: e.targetId, edgeType: e.edgeType },
      })),
      ...ensureSys,
      ...cmds,
      ...[...umbenannt].map(([sourceUid, targetUid]) => ({ op: 'merge-nodes', sourceUid, targetUid })),
    ];
    if (batch.length === 0) return { success: true, violations: [] };
    // ITEM-2026-604: graph_mutate nimmt nur Format-E. Den Typ der geloeschten Knoten kennt der
    // Bestand (`prev`), den der angelegten der Batch selbst.
    const typ = new Map(prev.nodes.map((n) => [n.uid, n.type]));
    // CR-GC-985: je Element (`full`), denn graphify liest die elementId; die gefaltete Liste (summary, der Default)
    // trägt sie nicht. Die Antwort wird gegen ihren Vertrag gelesen, nicht gecastet.
    const res = GraphMutateAnswerSchema.parse(
      await mutiereAmGate({
        ctx,
        eingabe: {
          formatE: commandsToFormatE(batch as MutateCommand[], (uid) => typ.get(uid)),
          consumerId: 'import-code',
          violations: 'full',
        },
        modus: 'normal',
      }),
    );
    return {
      success: res.success,
      tier: res.tier,
      violations: res.violations.map((v) => ({
        ruleId: v.ruleId,
        severity: v.severity,
        elementId: 'elementId' in v ? (v.elementId ?? '') : '',
        message: v.message,
        ...(v.fixHint !== undefined ? { fixHint: v.fixHint } : {}),
      })),
    };
  };
}

/**
 * Alte uid → neue uid eines Code-Knotens (CR-GC-856). graphify vergibt seit CR-GF-132 lesbare
 * uids und liefert die alte als `attributes.candidateId` (CR-GF-154). Ein Knoten des Bestands
 * gehört zu einem gelieferten, wenn seine uid ODER seine candidateId gleich dessen candidateId
 * ist — nie über den Namen: Ordner-MOD und Datei-MOD heißen beide nach dem Pfad. Ohne
 * origin-Stempel ist die Gleichheit von uid und candidateId der Beleg der Import-Herkunft.
 * Trifft eine candidateId zwei Knoten oder ein Knoten zwei gelieferte, bricht der Import ab.
 */
export function umbenennungen(
  bestand: ReadonlyArray<{ uid: string; attributes?: Record<string, unknown> }>,
  geliefert: ReadonlyArray<{ uid: string; attributes?: Record<string, unknown> }>,
): Map<string, string> {
  const map = new Map<string, string>();
  for (const neu of geliefert) {
    const c = neu.attributes?.['candidateId'];
    if (typeof c !== 'string') continue;
    const alt = bestand.filter((n) => n.uid !== neu.uid && (n.uid === c || n.attributes?.['candidateId'] === c));
    if (alt.length === 0) continue;
    if (alt.length > 1) {
      throw new Error(`graphcode import-code: candidateId ${c} trifft ${alt.length} Knoten (${alt.map((n) => n.uid).join(', ')}).`);
    }
    const vorher = map.get(alt[0].uid);
    if (vorher !== undefined) {
      throw new Error(`graphcode import-code: ${alt[0].uid} passt zu ${vorher} und zu ${neu.uid}.`);
    }
    map.set(alt[0].uid, neu.uid);
  }
  return map;
}
