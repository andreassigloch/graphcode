/**
 * rewind.ts — `graphcode rewind <ref>` (CR-GC-311), the recall half of
 * `UC-graph-time-travel`.
 *
 * The mechanism existed (drift marker + deterministic snapshot per commit +
 * `harness.reseed`), the OPERATION did not: recall was a hand procedure —
 * `git checkout <sha>` → `graphcode reseed` with the right snapshot path → back to the
 * original ref. Three steps a human has to get right, in order.
 *
 * Why this earns a verb rather than staying an FCHAIN of existing functions: the
 * sequence carries an invariant its steps cannot. `git checkout` and `reseed` are two
 * independent state changes; break between them and the Kuzu store sits on state A
 * while the working tree sits on state B. The drift marker does NOT catch that — it
 * marks un-exported *mutations*, not a store belonging to the wrong commit.
 *
 * The invariant is bought by never doing the checkout at all: `git show
 * <ref>:<snapshot>` reads the blob straight out of object storage, so the working tree
 * is never touched and there is no half-way state to return from. What remains is one
 * state change (the reseed), and a failed read leaves the store exactly where it was.
 *
 * Un-exported mutations abort the rewind (`--force` overrides): a reseed replaces the
 * store wholesale, so proceeding would discard model edits with no trace. The marker
 * is the one signal that they exist.
 *
 * @author andreas@siglochconsulting
 */
import { z } from 'zod/v4';
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { createHarness } from './create-harness.js';
import { deriveMemberName } from './mcp-server.js';
import { snapshotPfad } from '../kernel/harness-import.js';
import { exportMarke } from '../kernel/export-marker.js';
import { rufeGit } from '../projections/git.js';
import { arbeitsbereich } from '../kernel/workspace.js';

const { exportPending: EXPORT_PENDING_REL } = arbeitsbereich();

export const RewindSummarySchema = z.object({
  /** The git ref that was recalled, verbatim as given. */
  ref: z.string(),
  /** The resolved commit sha the snapshot was read from. */
  commit: z.string(),
  /** Repo-relative snapshot path inside that commit. */
  snapshot: z.string(),
  /** Element/trace counts after the reseed. */
  restored: z.object({ nodes: z.number().int(), edges: z.number().int() }),
  /** True when a set EXPORT_PENDING marker was overridden via `force`. */
  forced: z.boolean(),
});
export type RewindSummary = z.infer<typeof RewindSummarySchema>;

/** Was dem Konstruktor von `RewindError` uebergeben wird: die Meldung (SCHEMA-rewind-error-anfrage, CR-GC-1261). */
export const RewindErrorAnfrageSchema = z.string();
/** Was die Abweisung eines Rueckrufs traegt (SCHEMA-rewind-error). */
export const RewindErrorSchema = z.object({ name: z.string(), message: z.string() });

/** Raised for every expected failure — the CLI renders these without a stack. */
export class RewindError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'RewindError';
  }
}

function git(repoRoot: string, args: string[]): string {
  return rufeGit({ argumente: args, ordner: repoRoot, maxPuffer: 64 * 1024 * 1024 });
}

/**
 * Resolve `ref` to a commit sha. A bad ref must fail HERE, before anything is
 * written — `git show` on an unknown ref would otherwise surface as a read error
 * halfway through.
 */
function resolveCommit(repoRoot: string, ref: string): string {
  try {
    return git(repoRoot, ['rev-parse', '--verify', `${ref}^{commit}`]).trim();
  } catch {
    throw new RewindError(`unknown git ref "${ref}" — nothing was changed.`);
  }
}

/** The snapshot blob as committed under `ref`. Absent = the ref predates the snapshot. */
function readSnapshotAt(repoRoot: string, commit: string, snapshot: string): string {
  let blob: string;
  try {
    blob = git(repoRoot, ['show', `${commit}:${snapshot}`]);
  } catch {
    throw new RewindError(
      `commit ${commit.slice(0, 8)} carries no ${snapshot} — nothing was changed.`,
    );
  }
  try {
    JSON.parse(blob);
  } catch (err) {
    throw new RewindError(
      `${snapshot} at ${commit.slice(0, 8)} is not valid JSON (${
        err instanceof Error ? err.message : String(err)
      }) — nothing was changed.`,
    );
  }
  return blob;
}

/** Der Auftrag an `executeRewind` (SCHEMA-rewind-anfrage, CR-GC-1244). */
export const RewindAnfrageSchema = z.strictObject({
  repoRoot: z.string(),
  ref: z.string(),
  /** Reseed even though un-exported mutations exist. They are lost — that is the point of the flag. */
  force: z.boolean().optional(),
  /**
   * Snapshot path inside the target commit. Default: docs/graph/<member>.graph.json,
   * derived from the repo identity exactly as graph_export derives its write path
   * (CR-GC-374) — one derivation, not two.
   */
  snapshot: z.string().optional(),
  /** Wohin die Fortschrittszeilen gehen. */
  trace: z.function({ input: [z.string()], output: z.void() }).optional(),
});

/**
 * Recall the graph state committed at `ref`.
 *
 * The working tree is never touched: the snapshot is read from git object storage,
 * staged in the gitignored `.graphcode/` workspace, reseeded, and removed again. On
 * any failure the store is left untouched.
 */
export async function executeRewind(anfrage: z.infer<typeof RewindAnfrageSchema>): Promise<RewindSummary> {
  const trace = anfrage.trace ?? (() => {});
  const { repoRoot, ref, force = false, snapshot: vorgegeben } = RewindAnfrageSchema.parse(anfrage);
  const member = deriveMemberName(repoRoot);
  const snapshot = vorgegeben ?? snapshotPfad({ repoRoot: repoRoot, systemId: member });

  // Everything that can fail without side effects runs first, in cost order.
  const pending = exportMarke({ repoRoot: repoRoot }).liegt;
  if (pending && !force) {
    throw new RewindError(
      `un-exported model changes pending (${EXPORT_PENDING_REL}) — a rewind replaces the ` +
        'store wholesale and would discard them. Run graph_export first, or pass --force to drop them.',
    );
  }
  const commit = resolveCommit(repoRoot, ref);
  const blob = readSnapshotAt(repoRoot, commit, snapshot);
  trace(`rewind: ${ref} → ${commit.slice(0, 8)}, ${snapshot} (${blob.length} bytes)`);

  // The staging file lives under .graphcode/ (gitignored) so the working tree stays
  // clean even if the process dies between write and unlink. reseed() resolves paths
  // against repoRoot, so it has to sit inside the repo.
  const stageRel = join('.graphcode', 'rewind-staged.graph.json');
  const stageAbs = join(repoRoot, stageRel);
  mkdirSync(dirname(stageAbs), { recursive: true });
  writeFileSync(stageAbs, blob);

  const harness = await createHarness({
    repoRoot,
    scope: { workspaceId: member, systemId: member },
  });
  await harness.initialize();
  try {
    // reseed() clears EXPORT_PENDING itself — store and snapshot are back in sync,
    // which is exactly the post-state a recall promises.
    const restored = await harness.reseed({ relPath: stageRel });
    trace(`rewind: restored ${restored.nodes} nodes, ${restored.edges} edges`);
    return RewindSummarySchema.parse({ ref, commit, snapshot, restored, forced: pending });
  } finally {
    await harness.close();
    rmSync(stageAbs, { force: true });
  }
}
