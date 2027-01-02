/**
 * emit.ts — das LIVE-UPDATE-EVENT der Oberfläche (CR-GC-102).
 *
 * Eine post-apply-Hook-Fabrik: `makeUpdateEventHook` emittiert genau EIN
 * `LiveUpdateEvent` pro Mutation über eine `onEvent`-Senke (kein HTTP — den
 * SSE-Transport besitzt der Aufrufer, `surface/host.ts`). Verdrahtet wird sie
 * über `registerEmitters({ hooks, onEvent })`.
 *
 * Der Lernfeed wohnt seit CR-GC-447 NICHT mehr hier: `materializeTrajectory` ist
 * eine reine Projektion des Operations-Logs und damit `MOD-projections`
 * (`projections/trajectory.ts`). CR-GC-446 hat die beiden FUNCs getrennt
 * alloziert; diese Datei trägt nur noch die Surface-Hälfte.
 *
 * Version-keyed response cache (REQ-versioned-cache):
 *   `ResponseCache` — a tiny in-module class keyed by a store version string.
 *   Mutations invalidate it via dirty-flag; callers read `get(version, key)`.
 *
 * @author andreas@siglochconsulting
 */

import { LiveUpdateEventSchema, type MutateResult, type UpdateDomain, type LiveUpdateEvent } from '@sigloch/contracts/harness';
import { z } from 'zod/v4';
import { AppliedDeltaSchema, type AppliedDelta, type HookData, type HookResult } from '../kernel/hooks.js';
import { deltaToFormatE } from '@sigloch/graph-api-core';

// ---------------------------------------------------------------------------
// LiveUpdateEvent — the SSE invalidation contract is defined ONCE in
// @sigloch/contracts/harness (CR-GC-109), so the dashboard/host-bridge import
// the same Zod schema this harness emits (no fork, analog D1). Re-exported for
// graphcode-local consumers; runtime validation lives in LiveUpdateEventSchema.
// ---------------------------------------------------------------------------

export type { UpdateDomain, LiveUpdateEvent };

// ---------------------------------------------------------------------------
// Domain computation
// ---------------------------------------------------------------------------

/**
 * Derive the affected domains from a MutateResult.
 * Always includes 'graph'. Adds 'rules' when violations are present,
 * 'readiness' always (a mutation changes the readiness picture),
 * 'suggestions' when the tier is 'suggest'.
 */
export function computeDomains(result: MutateResult): UpdateDomain[] {
  const domains: UpdateDomain[] = ['graph'];
  if (result.violations.length > 0) {
    domains.push('rules');
  }
  domains.push('readiness');
  if (result.tier === 'suggest') {
    domains.push('suggestions');
  }
  return domains;
}

/**
 * Bis zu dieser Zahl geänderter Knoten und Kanten reist die Wirkung im Event, darüber liest der Empfänger den ganzen
 * Graphen (CR-GC-809). Gemessen in CR-GVE-397 bei 7.986 Elementen: 5.000 Änderungen kosten 13 ms und 1 MB, der ganze
 * Graph 51 ms und 3,9 MB. Darüber hinaus dominiert die Textmenge auf dem Kanal.
 */
export const MAX_DELTA_CHANGES = 5000;

/** Die Anfrage an `typeOfDeleted`: die Typen der gelöschten Knoten aus dem angewandten Delta und die gefragte uid (CR-GC-1184). */
export const TypeOfDeletedAnfrageSchema = z.object({
  deletedTypes: AppliedDeltaSchema.shape.deletedTypes,
  uid: z.string(),
});
export type TypeOfDeletedAnfrage = z.infer<typeof TypeOfDeletedAnfrageSchema>;

/** Die Antwort von `typeOfDeleted`: der Typ des gelöschten Knotens, ohne Eintrag keiner (CR-GC-1184). */
export const TypeOfDeletedAntwortSchema = z.string().optional();
export type TypeOfDeletedAntwort = z.infer<typeof TypeOfDeletedAntwortSchema>;

/** Der Typ eines gelöschten Knotens aus dem Stand vor dem Batch; ohne Eintrag keiner (kein Treffer in der Prototypkette). */
export function typeOfDeleted({ deletedTypes, uid }: TypeOfDeletedAnfrage): TypeOfDeletedAntwort {
  return Object.prototype.hasOwnProperty.call(deletedTypes, uid) ? deletedTypes[uid] : undefined;
}

/** Die Wirkung als Format-E; ohne Änderung oder über der Grenze keine: dann liest der Empfänger neu. */
function deltaText({ delta, deletedTypes }: AppliedDelta): string | undefined {
  const changes = delta.upsertNodes.length + delta.deleteNodes.length + delta.upsertEdges.length + delta.deleteEdges.length;
  if (changes === 0 || changes > MAX_DELTA_CHANGES) return undefined;
  try {
    return deltaToFormatE(delta, (uid) => typeOfDeleted({ deletedTypes, uid }));
  } catch (err) {
    // Der Text ist Zugabe, das Event die Nachricht: es geht trotzdem hinaus, der Empfänger liest den ganzen Graphen.
    process.stderr.write(`[graphcode] live event without delta: ${err instanceof Error ? err.message : String(err)}\n`);
    return undefined;
  }
}

// ---------------------------------------------------------------------------
// Hook factories
// ---------------------------------------------------------------------------

/** SCHEMA-update-hook-anfrage: die Senke, an die jedes Live-Ereignis geht (CR-GC-1253). */
export const UpdateHookAnfrageSchema = z.object({
  onEvent: z.function({ input: [LiveUpdateEventSchema], output: z.void() }),
});
/** SCHEMA-update-hook-antwort: der Post-apply-Hook, den der Aufrufer am HookSystem anmeldet. */
export const UpdateHookAntwortSchema = z.function();

/**
 * Returns a post-apply HookHandler that emits exactly ONE LiveUpdateEvent per
 * mutation via `onEvent`. Does not block (post-apply fire-and-collect).
 */
export function makeUpdateEventHook({
  onEvent,
}: z.infer<typeof UpdateHookAnfrageSchema>): (data: HookData) => void {
  const updateEventHook = (data: HookData): void => {
    if (data.phase !== 'post-apply') return;
    const result = data.result;
    const formatE = result.success && data.applied ? deltaText(data.applied) : undefined;
    const event: LiveUpdateEvent = {
      type: 'invalidate',
      domains: computeDomains(result),
      ts: new Date().toISOString(),
      ...(data.version !== undefined ? { version: data.version } : {}),
      ...(formatE !== undefined ? { formatE } : {}),
    };
    // CR-GC-984: das Ereignis geht auf den SSE-Draht — der Erzeuger prueft es (RC-04). Ein Bruch
    // verwirft das Ereignis; ein post-apply-Hook blockt nie, der Runner haelt den Fehler fest.
    LiveUpdateEventSchema.parse(event);
    onEvent(event);
    // No return → HookResult is { hookId: <registered id> } via the runner default.
  };
  return updateEventHook;
}

/** After a reseed: one `reset`, whatever was running; a reader takes the whole graph again (CR-GC-885). */
export function makeResetEventHook(
  onEvent: (event: LiveUpdateEvent) => void,
): (data: HookData) => HookResult | void {
  return (data: HookData): HookResult | void => {
    if (data.phase !== 'post-reset') return;
    const event: LiveUpdateEvent = {
      type: 'reset',
      domains: ['graph', 'readiness'],
      ts: new Date().toISOString(),
      ...(data.version !== undefined ? { version: data.version } : {}),
    };
    LiveUpdateEventSchema.parse(event);
    onEvent(event);
  };
}

// ---------------------------------------------------------------------------
// registerEmitters — canonical wiring point (CR-GC-102 public surface).
// ---------------------------------------------------------------------------

/** Die Anfrage an `registerEmitters` (SCHEMA-register-emitters-anfrage, CR-GC-1261). */
export const RegisterEmittersAnfrageSchema = z.object({
  /** Vom Hook-System das eine Mitglied, an dem angemeldet wird. */
  hooks: z.object({ registerHook: z.function({ input: [z.any(), z.any(), z.any()], output: z.string() }) }),
  /**
   * SSE / event sink. Called once per mutation with the LiveUpdateEvent.
   * Production host wires the SSE broadcast here; tests capture events.
   * If omitted, update-event hook is still registered but no-ops.
   */
  onEvent: z.function({ input: [z.any()], output: z.any() }).optional(),
});
/**
 * Register the built-in live-update emitter on `hooks` (id: 'emit-update-event').
 * The learning feed is NOT a hook: it is materialized in the tool layer as a
 * projection of the operations log (CR-252, `materializeTrajectory`), so there is
 * no per-mutation parallel write path here.
 *
 * Hook order is deterministic (registration order, per REQ-hook-order-deterministic).
 */
export function registerEmitters({
  hooks,
  onEvent,
}: z.infer<typeof RegisterEmittersAnfrageSchema>): void {
  const sink = onEvent ?? (() => { /* no-op when no SSE host */ });
  hooks.registerHook(
    'post-apply',
    makeUpdateEventHook({ onEvent: sink }),
    { id: 'emit-update-event' },
  );
  hooks.registerHook('post-reset', makeResetEventHook(sink), { id: 'emit-reset-event' });
}

// ---------------------------------------------------------------------------
// ResponseCache — version-keyed cache with dirty-flag (REQ-versioned-cache).
// ---------------------------------------------------------------------------

/**
 * Minimal version-keyed response cache. Invalidated by a dirty-flag that is
 * set whenever a live-update event is emitted (i.e., after every mutation).
 *
 * Usage pattern:
 *   const cache = new ResponseCache();
 *   // After each mutation (wired via onEvent):
 *   cache.invalidate();
 *   // On read:
 *   const hit = cache.get(storeVersion, 'query:nodes');
 *   if (!hit) { ... compute ... cache.set(storeVersion, 'query:nodes', value); }
 */
export class ResponseCache {
  private readonly store = new Map<string, unknown>();
  private dirty = false;

  /** Mark all entries dirty (called by the update-event emitter). */
  invalidate(): void {
    this.dirty = true;
    this.store.clear();
  }

  /** True iff the cache has been invalidated since last cleared. */
  isDirty(): boolean {
    return this.dirty;
  }

  /** Return a cached value keyed by (version, key), or undefined on miss/dirty. */
  get<T>(version: string, key: string): T | undefined {
    if (this.dirty) return undefined;
    return this.store.get(`${version}:${key}`) as T | undefined;
  }

  /** Store a value keyed by (version, key); clears the dirty flag. */
  set<T>(version: string, key: string, value: T): void {
    this.dirty = false;
    this.store.set(`${version}:${key}`, value);
  }
}
