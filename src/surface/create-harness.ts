/**
 * create-harness.ts — die Composition Root: Kuzu-Adapter, Hook-System und die
 * Live-Update-Emitter der Oberflaeche zu EINEM Harness verdrahtet (FUNC-create-harness).
 *
 * Bis CR-GC-475 lag diese Funktion im Paket-Barrel (`index.ts`) und wurde von sechs
 * Dateien von innen dort importiert. Sie komponiert Kern MIT Oberflaeche
 * (`registerEmitters` aus `./emit`) — also ist sie Oberflaeche, nicht Wurzel. Das
 * Barrel re-exportiert sie weiter; die Paket-Oberflaeche bleibt unveraendert.
 *
 * @author andreas@siglochconsulting
 */
import { join, dirname } from 'node:path';
import { mkdirSync } from 'node:fs';
import { z } from 'zod/v4';
import { KuzuAdapter } from '@sigloch/graph-api-core/kuzu';
import { createSeDescriptor } from '@sigloch/graph-api-core';
import { HarnessConfigSchema } from '@sigloch/contracts/harness';
import { GraphCodeHarness } from '../kernel/harness.js';
import { HarnessHandle } from '../kernel/harness-handle-contract.js';
import { loadGraphcodeConfig } from '../kernel/config.js';
import { HookSystem, HookSystemHandle } from '../kernel/hooks.js';
import { registerEmitters } from './emit.js';
import { arbeitsbereich } from '../kernel/workspace.js';

const { kuzu: KUZU_DIR } = arbeitsbereich();

/** Die Anfrage an `createHarness` (SCHEMA-create-harness-anfrage, CR-GC-1261): die Harness-Config und die Verdrahtung. */
export const CreateHarnessAnfrageSchema = z.object({
  ...HarnessConfigSchema.shape,
  /** Empfaenger der Live-Meldungen; der Host haengt hier seinen Sendeweg an. */
  onUpdateEvent: z.function({ input: [z.any()], output: z.any() }).optional(),
  /** Store-Lock entzogen (CR-GC-372) — der Aufrufer beendet seine Session. */
  onLockLost: z.function({ input: [], output: z.any() }).optional(),
  /**
   * Wo der Store liegt — Vorgabe `repoRoot` (CR-GC-496).
   *
   * `repoRoot` trug bis hierher DREI Bedeutungen in einer: die Urteilsquelle
   * (`graphcode.config.jsonc`), die Auflösungsbasis (`realRef`/`testRefs` gegen den echten
   * Quellbaum) und den Ort des Stores. Die ersten beiden zeigen auf ein echtes Repo; der
   * dritte muss in ein Wegwerf-Verzeichnis zeigen können, wenn der Live-Store des Repos einem
   * anderen Prozess gehört (`REQ-single-kuzu-owner`, CR-GC-218).
   *
   * Wer das brauchte, fiel aus dieser Fabrik heraus in den Konstruktor — und verlor damit
   * still die Config-Ladung und den policy-gebauten Descriptor (CR-GC-491 §1). Store,
   * `owner.lock` und Audit-Log ziehen gemeinsam hierher: der Lock bewacht weiterhin den
   * Store, den er meint.
   */
  storeRoot: z.string().optional(),
});

/**
 * Wire a harness over a disk-backed Kuzu store at `<repoRoot>/.graphcode/kuzu`.
 * Caller must `await harness.initialize()` before mutating. NEVER `:memory:` —
 * persistence is on disk (REQ-disk-persistence).
 *
 * The live-update emitter is registered by default (REQ-mutation-emits-event):
 * every mutation emits exactly one live-update event. A host passes `onUpdateEvent`
 * to wire its SSE broadcast; the harness core stays headless (no HTTP). The learning
 * feed (`<repoRoot>/.graphcode/trajectory.jsonl`) is materialized in the tool layer
 * as a projection of the operations log (CR-252), not by a harness hook. It lands
 * BESIDE that log, i.e. in the store dir (CR-GC-449) — for this factory the two are
 * the same directory; for a harness on a foreign store they are not, and the repo's
 * feed stays untouched.
 */
export async function createHarness(anfrage: z.input<typeof CreateHarnessAnfrageSchema>): Promise<GraphCodeHarness> {
  const { onUpdateEvent, onLockLost, storeRoot, ...config } = anfrage;
  const cfg = HarnessConfigSchema.parse(config);
  const kuzuPath = join(storeRoot ?? cfg.repoRoot, KUZU_DIR);
  // CR-GC-329: die Betriebs-Config des Repos — sie hält die Urteilsschwellen der
  // Architektur-Metriken. Fehlt die Datei, gilt der benannte contracts-Startwert
  // (`source: 'default'`); ist sie da und schemawidrig, bricht der Start hier ab,
  // statt still auf Defaults zu fallen.
  const graphcodeConfig = loadGraphcodeConfig(cfg.repoRoot);
  // graphcode owns the per-repo `.graphcode/` workspace (SPEC §4). Kuzu opens the
  // store at `kuzuPath` but needs its parent to exist — create it on first run.
  mkdirSync(dirname(kuzuPath), { recursive: true });
  const storage = new KuzuAdapter({
    // Dieselbe Descriptor-Herkunft wie im Gate (harness.ts) — die Policy ändert nur
    // die MT-Urteile, das DDL bleibt davon unberührt.
    ontology: createSeDescriptor(graphcodeConfig.config.metricPolicy),
    path: kuzuPath,
  });
  const hooks = new HookSystem({ preCommitTimeout: cfg.preCommitTimeout });
  HookSystemHandle.parse(hooks);
  registerEmitters({ hooks, onEvent: onUpdateEvent });
  // O2 lock guards the store this factory just wired: <repoRoot>/.graphcode (CR-GC-218).
  // storePath enables the CR-GC-249 schema-drift guard (auto-reseed on meta-model change).
  // SCHEMA-harness-handle (CR-GC-523): der Griff, den jeder Konsument abholt, ist an seiner
  // Uebergabe geprueft. Zurueck geht das Original: parse liefert eine Kopie ohne Prototyp.
  const harness = new GraphCodeHarness({
    config: cfg,
    storage,
    hooks,
    lockDir: dirname(kuzuPath),
    storePath: kuzuPath,
    graphcodeConfig,
    onLockLost,
  });
  HarnessHandle.parse(harness);
  return harness;
}
