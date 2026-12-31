/**
 * harness-handle-contract.ts — SCHEMA-harness-handle, der Vertrag des Harness-Griffs
 * (FLOW-harness-handle, CR-GC-523, ITEM-2026-064; ohne z.custom CR-GC-991).
 *
 * Der Griff ist ein Objekt mit Verhalten: `createHarness` liefert ihn, sechs
 * Konsumenten (Tool-Bindung, Werkzeug-Kontext, stdio-Server, run/rewind/import-code)
 * holen ihn ab. Ein Stand-in in einem Test oder ein halb konstruierter Harness fiele
 * sonst erst beim ersten Aufruf eines fehlenden Mitglieds um, weit weg von der Uebergabe.
 *
 * Der Vertrag ist die Form: jedes oeffentliche Mitglied der Klasse ist eine Funktion
 * (`z.function()`). Private Felder nennt er nicht, ein Griff mit MEHR Mitgliedern bleibt ein
 * Griff. Kein offenes Objekt: dessen Typ traegt eine Indexsignatur, der keine Klasseninstanz
 * genuegt, und der Griff waere als Parametertyp unbrauchbar (CR-GC-1245). Die genaue Signatur jedes Mitglieds steht an
 * `GraphCodeHarness`, nicht im Schema. Was die Zugriffe zurueckgeben (Repo-Wurzel, Scope,
 * Fokus-Schwelle), ist Verhalten: `HarnessConfigSchema.parse` im Konstruktor sichert es,
 * ein Test der Klasse prueft es.
 *
 * `parse` liefert eine Kopie ohne Prototyp, kein Harness. Der Erzeuger prueft deshalb und
 * gibt das ORIGINAL zurueck (FAQ erzeuger-parst-vertrag).
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import type { StorageAdapter } from '@sigloch/graph-api-core';
import { GraphEdgeSchema, GraphNodeSchema, GraphSchema, GraphScopeSchema } from '@sigloch/graph-api-core';
import { HarnessConfigSchema } from '@sigloch/contracts/harness';
import { LoadedConfigSchema } from './config.js';
import { HookSystemHandle } from './hooks.js';
import type { GraphCodeHarness } from './harness.js';

/**
 * Die Oberflaeche des Griffs. `satisfies Record<keyof GraphCodeHarness, …>` haelt die
 * Liste an der Klasse fest: ein neues oeffentliches Mitglied ohne Vertragszeile ist ein
 * Typfehler, ein Vertragsmitglied ohne Klassenmethode ebenso.
 */
const Mitglieder = {
  initialize: z.function(),
  close: z.function(),
  loadGraph: z.function(),
  getGraph: z.function(),
  getStore: z.function(),
  getHooks: z.function(),
  getRepoRoot: z.function(),
  getStoreDir: z.function(),
  getScope: z.function(),
  getGraphcodeConfig: z.function(),
  getMetricPolicy: z.function(),
  getLoadedRuleIds: z.function(),
  getFocusThreshold: z.function(),
  impact: z.function(),
  subgraph: z.function(),
  listElements: z.function(),
  testImpact: z.function(),
  mutate: z.function(),
  mutateWithStates: z.function(),
  probeMany: z.function(),
  evaluateRules: z.function(),
  importGraph: z.function(),
  seedFromJson: z.function(),
  reseed: z.function(),
} satisfies Record<keyof GraphCodeHarness, z.ZodType>;

/** Der Harness-Griff: ein Objekt, dessen Mitglieder Funktionen sind. */
export const HarnessHandle = z.object(Mitglieder);

/** Knoten und Kante, wie sie in den Speicher gehen: gelesen, also immer mit `attributes` (der Default ist dort schon gesetzt). */
const GespeicherterKnoten = z.object({ ...GraphNodeSchema.shape, attributes: GraphNodeSchema.shape.attributes.unwrap() });
const GespeicherteKante = z.object({ ...GraphEdgeSchema.shape, attributes: GraphEdgeSchema.shape.attributes.unwrap() });

/**
 * Der Speicher, den der Harness bekommt. Die Signaturen stehen hier aus, weil der Harness ihn
 * ohne Cast an Store und Lesewege weitergibt; `satisfies` haelt die Liste an der Schnittstelle fest.
 */
const Speicher = {
  name: z.string(),
  initialize: z.function({ input: [], output: z.promise(z.void()) }),
  shutdown: z.function({ input: [], output: z.promise(z.void()) }),
  loadGraph: z.function({ input: [GraphScopeSchema], output: z.promise(GraphSchema) }),
  saveNodes: z.function({ input: [z.array(GespeicherterKnoten)], output: z.promise(z.void()) }),
  deleteNodes: z.function({ input: [z.array(z.string())], output: z.promise(z.void()) }),
  saveEdges: z.function({ input: [z.array(GespeicherteKante)], output: z.promise(z.void()) }),
  deleteEdges: z.function({
    input: [z.array(z.object({ sourceId: z.string(), targetId: z.string(), edgeType: z.string() }))],
    output: z.promise(z.void()),
  }),
  getNode: z.function({ input: [z.string()], output: z.promise(GraphNodeSchema.nullable()) }),
  getSubgraph: z.function({
    input: [z.string(), z.number(), z.enum(['out', 'in', 'both']).optional()],
    output: z.promise(GraphSchema),
  }),
  stats: z.function({ input: [], output: z.promise(z.object({ nodeCount: z.number(), edgeCount: z.number() })) }),
  isHealthy: z.function({ input: [], output: z.promise(z.boolean()) }),
} satisfies Record<keyof StorageAdapter, z.ZodType>;

/** Die Anfrage an den Konstruktor des Harness (SCHEMA-harness-anfrage, CR-GC-1245). */
export const HarnessAnfrageSchema = z.object({
  config: HarnessConfigSchema,
  storage: z.object(Speicher),
  /** Ohne Angabe legt der Harness ein leeres Hook-System mit `config.preCommitTimeout` an. */
  hooks: HookSystemHandle.optional(),
  /**
   * Directory of the Kuzu store THIS harness's adapter opens — the O2 lock
   * (CR-GC-218) guards the store, not the repo. Defaults to the standard
   * layout `<repoRoot>/.graphcode`; a harness wired to a NON-default store
   * (tests: temp Kuzu + real repoRoot for the committed docs) MUST pass its
   * real store dir, or it false-positives against the repo's live owner.
   */
  lockDir: z.string().optional(),
  /**
   * Actual Kuzu store file path the adapter opens. Enables the CR-GC-249
   * schema-drift guard (auto-reseed on meta-model change). Production wiring
   * (createHarness) passes it; leave unset in adapter-injection tests.
   */
  storePath: z.string().optional(),
  /**
   * The repo's loaded `graphcode.config.jsonc` (CR-GC-329) — it carries the judging
   * thresholds of the architecture metrics, so the gate judges MT-01/MT-02 against
   * the SAME number `graph_metrics` reports. Production wiring (createHarness) passes
   * it; adapter-injection tests may omit it and get `DEFAULT_CONFIG`, i.e. contracts'
   * `DEFAULT_METRIC_POLICY` — the same named constant a repo without a config file
   * gets, never a second value.
   */
  graphcodeConfig: LoadedConfigSchema.optional(),
  /**
   * Der Store-Lock wurde uns entzogen (CR-GC-372): ein anderer Host hat ihn
   * übernommen, während dieser hier pulslos war. Der Aufrufer beendet daraufhin
   * seine Session — weiterschreiben hieße zwei Schreiber auf einem Kuzu-Store.
   */
  onLockLost: z.function({ input: [], output: z.void() }).optional(),
});
