/**
 * store-lock.ts — store-ownership lock (CR-GC-218, option O2).
 *
 * Enforces the LOCKED constraint REQ-single-kuzu-owner ("exactly one StorageAdapter
 * owns `.graphcode/kuzu`") at runtime: a second writer on the SAME store is refused
 * LOUDLY instead of silently clobbering it. This is the recall-while-writing /
 * two-agents-one-repo failure (CR §2) turned into a safe, explicit error.
 *
 * The robust, aligned answer to concurrency is a git worktree per agent — the store
 * lives in `.graphcode/` (gitignored, repo-root-relative), so each worktree gets its
 * OWN store automatically, no shared mutable state (git's model). This lock covers the
 * remaining case: two agents that DO share one working directory. It does NOT try to
 * enable multi-writer concurrency (that would break single-writer Kuzu — rejected).
 *
 * Robustness: the lockfile is created atomically (`O_EXCL`); a held lock is reclaimed
 * ONLY on positive evidence the owner is gone (same host + PID dead) or a clearly stale
 * corrupt file (unparseable + old) — never when the owner might still be alive.
 *
 * @author andreas@siglochconsulting
 */
import { openSync, writeSync, closeSync, readFileSync, rmSync, mkdirSync, statSync, existsSync, utimesSync } from 'node:fs';
import { dirname } from 'node:path';
import { hostname } from 'node:os';
import { z } from 'zod/v4';
import { LockOwner } from './lock-owner-contract.js';
import { paketStand } from './package-version.js';
import { bootStempel } from './build-stamp.js';

/** Grace period after which an UNPARSEABLE lockfile is treated as stale (a mid-write window is sub-second). */
const STALE_CORRUPT_MS = 5000;

/** Wie oft der Eigentümer seinen Lock stempelt (CR-GC-372). */
const HEARTBEAT_MS = 30_000;

/**
 * Ohne Puls so lange gilt ein Lock als frei — auch wenn seine PID lebt.
 *
 * Drei Schläge Spielraum: ein einzelner verpasster Schlag (Lastspitze, kurzer
 * Suspend) darf keinen Lock-Diebstahl auslösen.
 */
const STALE_HEARTBEAT_MS = 90_000;

/** Die Antwort von `lockVorhanden`: liegt die Sperrdatei (CR-GC-1258). */
export const LockVorhandenSchema = z.boolean();

/** Liegt die Sperrdatei, gleich ob sie einen Besitzer nennt (CR-GC-1258). */
export function lockVorhanden(lockPath: z.infer<typeof SperrbesitzerAnfrageSchema>): z.infer<typeof LockVorhandenSchema> {
  return LockVorhandenSchema.parse(existsSync(lockPath));
}

/** Die Anfrage an `readLockOwner`: der Pfad der Sperrdatei (CR-GC-1236). */
export const SperrbesitzerAnfrageSchema = z.string().min(1);
export type SperrbesitzerAnfrage = z.infer<typeof SperrbesitzerAnfrageSchema>;

/** Die Antwort von `readLockOwner`: der Besitzer, `null` ohne benennbaren Besitzer (CR-GC-1236). */
export const SperrbesitzerSchema = z.nullable(LockOwner);
export type Sperrbesitzer = z.infer<typeof SperrbesitzerSchema>;

/**
 * DER Leser des Lockfiles — eine Datei, ein Vertrag, eine Auslegung (CR-GC-420).
 *
 * `null` heißt „kein benennbarer Owner": Datei fehlt, ist unlesbar, ist kein JSON
 * oder erfüllt den Vertrag nicht. Alle drei Fälle sind für den Aufrufer derselbe —
 * er darf aus keinem von ihnen schließen, dass der bisherige Owner tot ist.
 */
export function readLockOwner(lockPath: SperrbesitzerAnfrage): Sperrbesitzer {
  try {
    const parsed = LockOwner.safeParse(JSON.parse(readFileSync(lockPath, 'utf8')));
    return parsed.success ? parsed.data : null;
  } catch {
    return null;
  }
}

/** SCHEMA-store-ownership-error: was die Abweisung eines zweiten Schreibers trägt (CR-GC-1259). */
export const StoreOwnershipErrorSchema = z.object({
  name: z.literal('StoreOwnershipError'),
  owner: LockOwner,
  lockPath: z.string().min(1),
  message: z.string(),
});

/** SCHEMA-store-ownership-error-anfrage: wer den Store hält und wo der Lock liegt. */
export const StoreOwnershipErrorAnfrageSchema = z.object({ owner: LockOwner, lockPath: z.string().min(1) });

/** Die Anfrage an `isAlive` (SCHEMA-is-alive-anfrage, CR-GC-1261): die Prozessnummer. */
export const IsAliveAnfrageSchema = z.number();
/** Lebt der Prozess? (SCHEMA-is-alive-antwort) */
export const IsAliveAntwortSchema = z.boolean();

/**
 * Die eine Lebensprobe fuer Lock-Owner, Viewer-Sitzungen, `status` und `upgrade`. EPERM heisst: der
 * Prozess lebt, gehoert aber einem anderen Nutzer.
 */
export function isAlive(pid: z.infer<typeof IsAliveAnfrageSchema>): z.infer<typeof IsAliveAntwortSchema> {
  // Zweite Verteidigungslinie hinter dem Vertrag (CR-GC-420): eine nicht-numerische PID darf NIE als
  // „nachweislich weg" gelten. `process.kill(undefined, 0)` wirft TypeError, nicht EPERM — ein `false`
  // an dieser Stelle löscht den Lock eines möglicherweise lebenden Owners.
  if (!Number.isInteger(pid) || pid <= 0) return true;
  try {
    process.kill(pid, 0);
    return true; // signal delivered → alive
  } catch (err) {
    return (err as NodeJS.ErrnoException).code === 'EPERM'; // exists but not ours → alive
  }
}

/** Thrown when the store is already owned by a live process (a second writer is refused). */
export class StoreOwnershipError extends Error {
  override readonly name = 'StoreOwnershipError' as const;
  readonly owner: LockOwner;
  readonly lockPath: string;

  constructor(anfrage: z.infer<typeof StoreOwnershipErrorAnfrageSchema>) {
    const { owner, lockPath } = StoreOwnershipErrorAnfrageSchema.parse(anfrage);
    super(
      `graphcode: this store is already owned by pid ${owner.pid} on ${owner.hostname} ` +
        `(since ${owner.startedAt}) — exactly one writer per store (REQ-single-kuzu-owner). ` +
        `Run your second agent in its own git worktree (its own .graphcode store): ` +
        `\`gcw <branch>\` or \`git worktree add ../<dir> <branch>\`. ` +
        `If you are certain no other graphcode is running, delete ${lockPath}.`,
    );
    this.owner = owner;
    this.lockPath = lockPath;
    StoreOwnershipErrorSchema.parse(this);
  }
}

/** Thrown when a write finds the lock gone or taken over by another process (CR-GC-1042). */
export class StoreLockLostError extends Error {
  constructor(readonly lockPath: string) {
    super(
      `graphcode: this process no longer owns the store lock ${lockPath} — another host took it over. ` +
        `The write was refused: two writers on one Kuzu store lose data silently (REQ-single-kuzu-owner). ` +
        `Restart the session; it then re-reads the store from disk.`,
    );
    this.name = 'StoreLockLostError';
  }
}

/** Wann dieser Prozess gestartet ist — beim Laden des Moduls genommen, ändert sich nicht mehr. */
const PROZESSSTART: string = new Date(Date.now() - process.uptime() * 1000).toISOString();

/** SCHEMA-store-lock-anfrage: die Lock-Datei und wer erfährt, dass der Lock entzogen wurde (CR-GC-1253). */
export const StoreLockAnfrageSchema = z.object({
  lockPath: z.string().min(1),
  onLockLost: z.function({ input: [], output: z.void() }).optional(),
});

/** A single-owner lock over a store directory, held for the life of the harness process. */
export class StoreLock {
  private held = false;
  private readonly me: LockOwner;
  private pulse: NodeJS.Timeout | null = null;

  private readonly lockPath: string;
  /**
   * Der Lock gehört uns nicht mehr (ein anderer hat ihn übernommen, während wir pulslos waren). Der
   * Aufrufer MUSS die Session beenden — zwei Schreiber auf einem Kuzu-Store sind der Fall, den O2 ausschließt.
   */
  private readonly onLockLost: (() => void) | undefined;

  constructor({ lockPath, onLockLost }: z.infer<typeof StoreLockAnfrageSchema>) {
    this.lockPath = lockPath;
    this.onLockLost = onLockLost;
    this.me = {
      pid: process.pid,
      hostname: hostname(),
      startedAt: PROZESSSTART,
      version: paketStand().version,
      // CR-GC-620/1041: beim Laden des Moduls genommen, nicht bei der Lock-Uebernahme. Ein
      // befoerderter Proxy fuehrt den Code seines Starts aus, nicht den der Platte.
      boot: bootStempel(),
    };
  }

  /** Acquire the lock, or throw StoreOwnershipError if a live owner already holds it. */
  acquire(): void {
    if (this.held) return;
    mkdirSync(dirname(this.lockPath), { recursive: true });
    // Two tries: the second runs only after a stale lock was reclaimed.
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const fd = openSync(this.lockPath, 'wx'); // O_EXCL — atomic create-if-absent
        writeSync(fd, JSON.stringify(this.me, null, 2));
        closeSync(fd);
        this.held = true;
        this.startPulse();
        return;
      } catch (err) {
        if ((err as NodeJS.ErrnoException).code !== 'EEXIST') throw err;
        if (this.reclaimIfStale()) continue; // stale → removed, retry
        throw new StoreOwnershipError({ owner: this.readOwner() ?? this.me, lockPath: this.lockPath });
      }
    }
    throw new Error(`StoreLock: failed to acquire ${this.lockPath} after reclaiming a stale lock.`);
  }

  /** Release the lock — only if THIS process still owns it (never remove a foreign lock). */
  release(): void {
    this.stopPulse();
    if (!this.held) return;
    const owner = this.readOwner();
    if (owner && owner.pid === this.me.pid && owner.hostname === this.me.hostname) {
      rmSync(this.lockPath, { force: true });
    }
    this.held = false;
  }

  /**
   * Ein Schlag: bestätigt, dass die Datei noch uns gehört, und stempelt sie.
   *
   * Gestempelt wird per `utimesSync`, nicht durch Neuschreiben des Inhalts — ein
   * Zeitstempel kann nicht halb geschrieben sein, ein JSON-Dokument schon (und
   * `reclaimIfStale` liest genau diese Datei aus einem anderen Prozess).
   *
   * Rückgabe `false` heißt: der Lock ist weg oder gehört einem anderen. Öffentlich,
   * weil der Timer nur der übliche Auslöser ist — ein Aufrufer darf jederzeit fragen.
   */
  heartbeat(): boolean {
    const owner = this.readOwner();
    if (!owner || owner.pid !== this.me.pid || owner.hostname !== this.me.hostname) return false;
    try {
      const now = new Date();
      utimesSync(this.lockPath, now, now);
      return true;
    } catch {
      return false; // Datei verschwunden zwischen Lesen und Stempeln
    }
  }

  /**
   * Vor jedem Schreiben auf den Store: der Lock gehört noch uns, sonst wird abgewiesen (CR-GC-1042).
   *
   * Der Puls merkt den Verlust erst nach bis zu `HEARTBEAT_MS`. In diesem Fenster nahm ein Host ohne
   * Lock weiter Schreibzüge an: Kuzu verweigert den zweiten Schreiber nicht, und der Store verlor
   * still Kanten, die beide Seiten als angenommen gemeldet hatten. Der Verlust wird wie beim Puls
   * gemeldet (`onLockLost`, einmal), und der Schreibzug scheitert laut.
   */
  assertHeld(): void {
    if (this.heartbeat()) return;
    if (this.held) {
      this.stopPulse();
      this.held = false;
      this.onLockLost?.();
    }
    throw new StoreLockLostError(this.lockPath);
  }

  private startPulse(): void {
    this.stopPulse();
    this.pulse = setInterval(() => {
      if (this.heartbeat()) return;
      // Verloren: nicht mehr freigeben (das wäre ein fremder Lock) und den Aufrufer
      // informieren, damit die Session endet statt weiterzuschreiben.
      this.stopPulse();
      this.held = false;
      this.onLockLost?.();
    }, HEARTBEAT_MS);
    this.pulse.unref?.(); // ein Lock darf den Prozess nicht am Leben halten
  }

  private stopPulse(): void {
    if (!this.pulse) return;
    clearInterval(this.pulse);
    this.pulse = null;
  }

  /** Der Zugang zum Besitzer der Sperrdatei (CR-GC-1258). */
  static besitzer(lockPath: SperrbesitzerAnfrage): Sperrbesitzer {
    return readLockOwner(lockPath);
  }

  /** Liegt die Sperrdatei (CR-GC-1258). */
  static vorhanden(lockPath: SperrbesitzerAnfrage): z.infer<typeof LockVorhandenSchema> {
    return lockVorhanden(lockPath);
  }

  private readOwner(): LockOwner | null {
    return readLockOwner(this.lockPath);
  }

  /** Remove the lockfile IFF it is provably stale; return whether it was reclaimed. */
  private reclaimIfStale(): boolean {
    const owner = this.readOwner();
    if (!owner) {
      // Unparseable: stale only if it has sat around longer than a mid-write window.
      const age = this.lockAgeMs();
      if (age !== null && age > STALE_CORRUPT_MS) {
        rmSync(this.lockPath, { force: true });
        return true;
      }
      return false;
    }
    // Pulslos = frei, egal was die PID sagt (CR-GC-372): nach einem Reboot kann die
    // Nummer im Lock einem fremden Prozess gehören, und ein hängender Host lebt für
    // `kill(pid, 0)`, bedient aber niemanden. Gilt auch cross-host — der Puls ist die
    // eine Aussage, die über Rechnergrenzen hinweg trägt.
    const age = this.lockAgeMs();
    if (age !== null && age > STALE_HEARTBEAT_MS) {
      rmSync(this.lockPath, { force: true });
      return true;
    }
    // Cross-host: cannot verify liveness → never reclaim (safest: refuse).
    if (owner.hostname !== this.me.hostname) return false;
    // Same host: reclaim only if the owning process is provably gone.
    if (!isAlive(owner.pid)) {
      rmSync(this.lockPath, { force: true });
      return true;
    }
    return false;
  }

  private lockAgeMs(): number | null {
    try {
      if (!existsSync(this.lockPath)) return null;
      return Date.now() - statSync(this.lockPath).mtimeMs;
    } catch {
      return null;
    }
  }
}
