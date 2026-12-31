/**
 * HookSystem — pre-commit / post-apply hook runner + CR-GC-102 enrichments.
 *
 * CR-GC-100 scope: Apply-Gate hook runner (FCHAIN-apply-gate steps 1 & 5).
 * CR-GC-102 adds: trajectory/event emission via post-apply hooks, version-keyed
 * response cache with dirty-flag (REQ-versioned-cache), and the
 * `registerEmitters` helper that wires those two built-in post-apply hooks.
 *
 * Public method signatures are STABLE — CR-102 enriches only impl + new exports.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { MutateCommandSchema, MutateResultSchema, type MutateCommand, type MutateResult } from '@sigloch/contracts/harness';
import { GraphDeltaSchema } from '@sigloch/graph-api-core';

/** Hook lifecycle phases. `post-reset` = the whole graph was replaced beside the gate (CR-GC-885). */
export type HookType = 'pre-commit' | 'post-apply' | 'post-reset' | 'nightly';

/** A pre-commit hook may veto the mutation by returning `{ block: true }`. */
export const HookResultSchema = z.object({
  hookId: z.string(),
  /** true → abort the apply (pre-commit only). */
  block: z.boolean().optional(),
  /** Human-readable reason, surfaced on block. */
  message: z.string().optional(),
});
export type HookResult = z.infer<typeof HookResultSchema>;

/**
 * What an applied batch did to the store (CR-GC-809). Absent where the batch never reached it. Reine Daten
 * (CR-GC-1184): `deletedTypes` trägt die Typen der gelöschten Knoten aus dem Stand VOR dem Batch — ein
 * gelöschter Knoten hat danach keinen; die Abfrage als Funktion ist `typeOfDeleted` in emit.ts.
 */
export const AppliedDeltaSchema = z.object({
  delta: GraphDeltaSchema,
  deletedTypes: z.record(z.string(), z.string()),
});
export type AppliedDelta = z.infer<typeof AppliedDeltaSchema>;

/**
 * Pre-commit hooks see the proposed commands; post-apply hooks see the result. `version` is the graph
 * version this result leads to: the counter moves in `recordAudit`, after these hooks, and writes are
 * serialized, so the value is known here (CR-GC-809). Unset for a harness without a tool layer.
 */
export const HookDataSchema = z.discriminatedUnion('phase', [
  z.object({ phase: z.literal('pre-commit'), commands: z.array(MutateCommandSchema) }),
  z.object({
    phase: z.literal('post-apply'),
    result: MutateResultSchema,
    applied: AppliedDeltaSchema.optional(),
    version: z.number().int().nonnegative().optional(),
  }),
  z.object({ phase: z.literal('post-reset'), version: z.number().int().nonnegative().optional() }),
]);
export type HookData = z.infer<typeof HookDataSchema>;

export type HookHandler = (data: HookData) => HookResult | void | Promise<HookResult | void>;

export interface HookOptions {
  /** Stable id; defaults to `${type}-${index}`. */
  id?: string;
}

interface RegisteredHook {
  id: string;
  handler: HookHandler;
}

/** Die Anfrage an den Konstruktor des Hook-Systems (SCHEMA-hook-system-anfrage, CR-GC-1245). */
export const HookSystemAnfrageSchema = z.object({
  /** Max wall-clock per pre-commit hook before it is treated as a block. */
  preCommitTimeout: z.number(),
});

/** Run a handler with a timeout; a timeout is treated as a block. */
async function withTimeout(
  id: string,
  handler: HookHandler,
  data: HookData,
  timeoutMs: number,
): Promise<HookResult> {
  let timer: ReturnType<typeof setTimeout> | undefined;
  const timeout = new Promise<HookResult>((resolve) => {
    timer = setTimeout(
      () => resolve({ hookId: id, block: true, message: `hook ${id} timed out after ${timeoutMs}ms` }),
      timeoutMs,
    );
  });
  try {
    const run = Promise.resolve(handler(data)).then(
      (r): HookResult => r ?? { hookId: id },
    );
    return await Promise.race([run, timeout]);
  } catch (err) {
    // A throwing pre-commit hook is treated as a block (fail-closed, no silent swallow).
    return { hookId: id, block: true, message: err instanceof Error ? err.message : String(err) };
  } finally {
    if (timer) clearTimeout(timer);
  }
}

export class HookSystem {
  private readonly hooks = new Map<HookType, RegisteredHook[]>();
  private readonly preCommitTimeout: number;
  private versionSource?: () => number;

  constructor(anfrage: z.infer<typeof HookSystemAnfrageSchema>) {
    this.preCommitTimeout = HookSystemAnfrageSchema.parse(anfrage).preCommitTimeout;
  }

  /** Register a handler for a phase. Hooks run in registration order. */
  registerHook(type: HookType, handler: HookHandler, opts: HookOptions = {}): string {
    const list = this.hooks.get(type) ?? [];
    const id = opts.id ?? `${type}-${list.length}`;
    list.push({ id, handler });
    this.hooks.set(type, list);
    return id;
  }

  /** Die pre-commit-Hooks in Registrierungsreihenfolge und ihr Zeitlimit; gefahren werden sie von `runPreCommitHooks`. */
  preCommit(): { handlers: readonly RegisteredHook[]; timeoutMs: number } {
    return { handlers: this.hooks.get('pre-commit') ?? [], timeoutMs: this.preCommitTimeout };
  }

  /**
   * Step 5 of FCHAIN-apply-gate. Runs post-apply hooks in registration order.
   * Fire-and-collect: results are returned but never block. (CR-102 adds
   * trajectory/event emission behind this same call site.)
   */
  async runPostApplyHooks(result: MutateResult, applied?: AppliedDelta): Promise<HookResult[]> {
    const bumps = result.success && result.mutations > 0 ? 1 : 0;
    const current = this.versionSource?.();
    return this.runFireAndCollect('post-apply', {
      phase: 'post-apply', result,
      ...(applied ? { applied } : {}),
      ...(current !== undefined ? { version: current + bumps } : {}),
    });
  }

  /** After a reseed: the graph was replaced beside the gate, and the live view must hear of it (CR-GC-885). */
  async runPostResetHooks(): Promise<HookResult[]> {
    const version = this.versionSource?.();
    return this.runFireAndCollect('post-reset', { phase: 'post-reset', ...(version !== undefined ? { version } : {}) });
  }

  /** The tool layer owns the version counter; it tells the hooks where it stands (CR-GC-809). */
  setVersionSource(source: () => number): void {
    this.versionSource = source;
  }

  currentVersion(): number {
    return this.versionSource?.() ?? 0;
  }

  private async runFireAndCollect(type: HookType, data: HookData): Promise<HookResult[]> {
    const out: HookResult[] = [];
    for (const { id, handler } of this.hooks.get(type) ?? []) {
      try {
        const r = await Promise.resolve(handler(data));
        out.push(r ?? { hookId: id });
      } catch (err) {
        // Post-apply never blocks; record the failure, keep going.
        out.push({ hookId: id, message: err instanceof Error ? err.message : String(err) });
      }
    }
    return out;
  }

  /**
   * Minimal typed entry point for the nightly batch (CR-102 fills in the
   * scheduling/learning logic). Runs registered nightly hooks once, now.
   */
  async scheduleNightlyBatch(): Promise<HookResult[]> {
    const list = this.hooks.get('nightly') ?? [];
    const out: HookResult[] = [];
    for (const { id, handler } of list) {
      const r = await Promise.resolve(
        handler({ phase: 'post-apply', result: {
          success: true, appliedCommands: 0, mutations: 0, violations: [],
        } }),
      );
      out.push(r ?? { hookId: id });
    }
    return out;
  }
}

/**
 * SCHEMA-hook-system — die Oberfläche des Hook-Systems, wie seine Nutzer sie holen (CR-GC-1238).
 * Der Vertrag ist die Form: jedes öffentliche Mitglied ist eine Funktion; `satisfies` hält die
 * Liste an der Klasse fest. `parse` liefert eine Kopie ohne Prototyp: wer prüft, gibt das
 * Original weiter (wie `HarnessHandle`).
 */
export const HookSystemHandle = z.object({
  registerHook: z.function(),
  preCommit: z.function(),
  runPostApplyHooks: z.function(),
  runPostResetHooks: z.function(),
  setVersionSource: z.function(),
  currentVersion: z.function(),
  scheduleNightlyBatch: z.function(),
} satisfies Record<keyof HookSystem, z.ZodType>);

/** Die Anfrage an die pre-commit-Stufe (SCHEMA-precommit-anfrage, CR-GC-1245): das Hook-System und der Batch. */
export const PreCommitAnfrageSchema = z.object({
  hooks: HookSystemHandle,
  commands: z.array(MutateCommandSchema),
});

/** Die Antwort der pre-commit-Stufe (SCHEMA-hook-result): je Hook ein Ergebnis, leer ohne Hook. */
export const HookErgebnisseSchema = z.array(HookResultSchema);

/**
 * Step 1 of FCHAIN-apply-gate (FUNC-precommit-hooks). Runs pre-commit hooks in registration order.
 * Returns one HookResult per hook (empty when none registered → no-op).
 * The caller blocks the apply iff any result has `block: true`.
 */
export async function runPreCommitHooks({
  hooks,
  commands,
}: z.infer<typeof PreCommitAnfrageSchema>): Promise<z.infer<typeof HookErgebnisseSchema>> {
  if (!(hooks instanceof HookSystem)) throw new Error('[runPreCommitHooks] hooks is not a HookSystem');
  const { handlers, timeoutMs } = hooks.preCommit();
  const data: HookData = { phase: 'pre-commit', commands };
  const results: HookResult[] = [];
  for (const { id, handler } of handlers) {
    results.push(await withTimeout(id, handler, data, timeoutMs));
  }
  return HookErgebnisseSchema.parse(results);
}
