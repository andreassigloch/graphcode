/**
 * TEST-store-lock (CR-GC-218) — store-ownership lock (O2) + write serialization (O3).
 *
 * O2: a second writer on the SAME `.graphcode` store is refused LOUDLY, not silently
 * clobbered; a stale lock (dead owner / old corrupt file) is auto-reclaimed; a live
 * owner (or a cross-host owner we can't verify) is never clobbered. O3: a reseed never
 * interleaves with a mutate. Real disk, no mocks.
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { mkdtempSync, mkdirSync, rmSync, writeFileSync, readFileSync, existsSync, utimesSync } from 'node:fs';
import { tmpdir, hostname } from 'node:os';
import { join } from 'node:path';
import { KuzuAdapter } from './helpers/store.js';
import { SE_DESCRIPTOR } from '@sigloch/graph-api-core';
import { StoreLock, StoreOwnershipError, StoreLockLostError } from '../src/kernel/store-lock.js';
import { paketStand } from '../src/kernel/package-version.js';
import { codeRootDir, neuesteAenderung, installierteContracts, bootStempel } from '../src/kernel/build-stamp.js';
import { readHostStatus } from '../src/surface/status.js';
import { GraphCodeHarness } from '../src/kernel/harness.js';
import type { HarnessConfig, MutateCommand } from '@sigloch/contracts/harness';

describe('TEST-store-lock (CR-GC-218 O2): store-ownership lock', () => {
  let dir: string;
  let lockPath: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'graphcode-lock-'));
    lockPath = join(dir, '.graphcode', 'owner.lock');
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  it('assertHeld (CR-GC-1042): passes while owned; after a takeover it throws and reports the loss once', () => {
    let lost = 0;
    const a = new StoreLock({ lockPath, onLockLost: () => { lost++; } });
    a.acquire();
    expect(() => a.assertHeld()).not.toThrow();
    // Ein anderer Host nimmt die Datei: fremde PID im Lock.
    writeFileSync(lockPath, JSON.stringify({ pid: 1, hostname: hostname(), startedAt: new Date().toISOString(), version: '0', boot: 'x' }));
    expect(() => a.assertHeld()).toThrow(StoreLockLostError);
    expect(() => a.assertHeld()).toThrow(StoreLockLostError);
    expect(lost).toBe(1);
    expect(readFileSync(lockPath, 'utf8')).toContain('"pid":1'); // der fremde Lock bleibt unangetastet
    a.release();
  });

  it('refuses a second owner while the first is held (loud, not silent)', () => {
    const a = new StoreLock({ lockPath });
    a.acquire();
    expect(existsSync(lockPath)).toBe(true);

    const b = new StoreLock({ lockPath });
    // Owner pid is THIS process → alive → refused.
    expect(() => b.acquire()).toThrow(StoreOwnershipError);
    a.release();
  });

  it('stempelt den eigenen Build in den Lock — die Quelle der Host-Version in `status` (CR-GC-376)', () => {
    const a = new StoreLock({ lockPath });
    a.acquire();
    const owner = JSON.parse(readFileSync(lockPath, 'utf8')) as { version?: string };
    // Kein Literal: verglichen wird gegen dieselbe package.json, die der Handshake nennt —
    // sonst pinnt der Test eine Zahl, die beim naechsten Release luegt.
    expect(owner.version).toBe(paketStand().version);
    a.release();
  });

  it('release removes the lock so it can be re-acquired', () => {
    const a = new StoreLock({ lockPath });
    a.acquire();
    a.release();
    expect(existsSync(lockPath)).toBe(false);
    const b = new StoreLock({ lockPath });
    expect(() => b.acquire()).not.toThrow();
    b.release();
  });

  it('reclaims a stale lock whose owner PID is dead', () => {
    mkdirSync(join(dir, '.graphcode'), { recursive: true });
    // A dead owner: an improbable PID on this host.
    writeFileSync(lockPath, JSON.stringify({ pid: 2147480000, hostname: hostname(), startedAt: '2020-01-01T00:00:00.000Z' }));
    const lock = new StoreLock({ lockPath });
    expect(() => lock.acquire()).not.toThrow(); // stale → reclaimed
    lock.release();
  });

  it('NEVER clobbers a live owner nor a cross-host owner it cannot verify', () => {
    mkdirSync(join(dir, '.graphcode'), { recursive: true });
    // Live owner (this very process pid).
    writeFileSync(lockPath, JSON.stringify({ pid: process.pid, hostname: hostname(), startedAt: new Date(0).toISOString() }));
    expect(() => new StoreLock({ lockPath }).acquire()).toThrow(StoreOwnershipError);
    // Cross-host owner — liveness unverifiable → refuse.
    writeFileSync(lockPath, JSON.stringify({ pid: 12345, hostname: 'some-other-host', startedAt: new Date(0).toISOString() }));
    expect(() => new StoreLock({ lockPath }).acquire()).toThrow(StoreOwnershipError);
  });

  it('reclaims an unparseable lock only after the mid-write grace window', () => {
    mkdirSync(join(dir, '.graphcode'), { recursive: true });
    writeFileSync(lockPath, 'not-json-garbage');
    // Fresh corrupt file (mid-write window) → refuse.
    expect(() => new StoreLock({ lockPath }).acquire()).toThrow(StoreOwnershipError);
    // Age it past the grace window → reclaim.
    const old = new Date(Date.now() - 60_000);
    utimesSync(lockPath, old, old);
    expect(() => new StoreLock({ lockPath }).acquire()).not.toThrow();
  });
});

// ---------------------------------------------------------------------------

function makeHarness(repoRoot: string): GraphCodeHarness {
  mkdirSync(join(repoRoot, '.graphcode'), { recursive: true });
  const storage = new KuzuAdapter({ ontology: SE_DESCRIPTOR, path: join(repoRoot, '.graphcode/kuzu') });
  const config: HarnessConfig = {
    repoRoot,
    scope: { workspaceId: 'demo-ws', systemId: 'lock-svc' },
    consumerType: 'agent',
    preCommitTimeout: 5000,
  };
  return new GraphCodeHarness({ config, storage });
}

describe('TEST-store-lock (CR-GC-218): harness enforces one owner + serializes writes', () => {
  let repoRoot: string;

  beforeEach(() => {
    repoRoot = mkdtempSync(join(tmpdir(), 'graphcode-owner-'));
  });
  afterEach(() => rmSync(repoRoot, { recursive: true, force: true }));

  it('O2: a second harness on the SAME store is refused at initialize()', async () => {
    const h1 = makeHarness(repoRoot);
    await h1.initialize();
    try {
      const h2 = makeHarness(repoRoot);
      await expect(h2.initialize()).rejects.toThrow(StoreOwnershipError);
    } finally {
      await h1.close();
    }
    // After the owner closes, a new harness can take the store.
    const h3 = makeHarness(repoRoot);
    await expect(h3.initialize()).resolves.toBeUndefined();
    await h3.close();
  });

  it('O3: a concurrent reseed + mutate never interleave (both settle, store stays consistent)', async () => {
    const harness = makeHarness(repoRoot);
    await harness.initialize();
    try {
      const spec: MutateCommand[] = [
        { op: 'add-node', node: { uid: 'SYS-x', type: 'SYS', name: 'X', description: '', attributes: {} } },
      ];
      // Fire both writes without awaiting between them — the serializer must FIFO them.
      const [, res] = await Promise.all([harness.mutate({ commands: spec }), harness.mutate({ commands: spec })]);
      expect(res.success).toBe(true);
      // Store is consistent (the upsert-by-uid means one SYS-x, no corruption/dup crash).
      expect(harness.getGraph().nodes.filter((n) => n.uid === 'SYS-x')).toHaveLength(1);
    } finally {
      await harness.close();
    }
  });
});

describe('TEST-store-lock (CR-GC-372): Puls statt nur PID', () => {
  let dir: string;
  let lockPath: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'graphcode-pulse-'));
    lockPath = join(dir, '.graphcode', 'owner.lock');
    mkdirSync(join(dir, '.graphcode'), { recursive: true });
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  /** Altert die Lock-Datei um `ms`, ohne zu warten. */
  function age(ms: number): void {
    const t = new Date(Date.now() - ms);
    utimesSync(lockPath, t, t);
  }

  it('übernimmt einen pulslosen Lock, obwohl die PID lebt', () => {
    const owner = new StoreLock({ lockPath });
    owner.acquire(); // PID = dieser Prozess, also nachweislich am Leben
    age(120_000); // zwei Minuten kein Schlag
    const other = new StoreLock({ lockPath });
    expect(() => other.acquire()).not.toThrow();
    other.release();
  });

  it('übernimmt auch den Lock eines fremden Rechners, wenn er pulslos ist', () => {
    writeFileSync(
      lockPath,
      JSON.stringify({ pid: 1234, hostname: 'ein-anderer-rechner', startedAt: '2020-01-01T00:00:00.000Z' }),
    );
    age(120_000);
    const lock = new StoreLock({ lockPath });
    expect(() => lock.acquire()).not.toThrow();
    lock.release();
  });

  it('lässt einen frisch gestempelten Lock IN RUHE — auch cross-host', () => {
    writeFileSync(
      lockPath,
      JSON.stringify({ pid: 1234, hostname: 'ein-anderer-rechner', startedAt: '2020-01-01T00:00:00.000Z' }),
    );
    const lock = new StoreLock({ lockPath });
    expect(() => lock.acquire()).toThrow(StoreOwnershipError);
  });

  it('hält den eigenen Lock mit jedem Schlag jung', () => {
    const owner = new StoreLock({ lockPath });
    owner.acquire();
    age(120_000);
    expect(owner.heartbeat()).toBe(true); // stempelt neu
    const other = new StoreLock({ lockPath });
    expect(() => other.acquire()).toThrow(StoreOwnershipError);
    owner.release();
  });

  it('meldet den Verlust, wenn ein anderer den Lock übernommen hat', () => {
    const owner = new StoreLock({ lockPath });
    owner.acquire();
    // Übernahme durch einen anderen Prozess: fremder Inhalt an derselben Stelle.
    writeFileSync(lockPath, JSON.stringify({ pid: 1234, hostname: 'anderer', startedAt: '2026-01-01T00:00:00.000Z' }));
    expect(owner.heartbeat()).toBe(false);
  });

  it('meldet den Verlust auch, wenn die Lock-Datei verschwindet', () => {
    const owner = new StoreLock({ lockPath });
    owner.acquire();
    rmSync(lockPath, { force: true });
    expect(owner.heartbeat()).toBe(false);
  });
});

describe('TEST-store-lock (CR-GC-420): der Lock ist ein Vertrag, kein Cast', () => {
  let dir: string;
  let lockPath: string;

  beforeEach(() => {
    dir = mkdtempSync(join(tmpdir(), 'graphcode-contract-'));
    lockPath = join(dir, '.graphcode', 'owner.lock');
    mkdirSync(join(dir, '.graphcode'), { recursive: true });
  });
  afterEach(() => rmSync(dir, { recursive: true, force: true }));

  /** Altert die Lock-Datei um `ms`, ohne zu warten. */
  function age(ms: number): void {
    const t = new Date(Date.now() - ms);
    utimesSync(lockPath, t, t);
  }

  it('holt einen FRISCHEN Lock OHNE pid nicht zurück — auch nicht auf demselben Rechner', () => {
    // Format-Drift/abgeschnittener Write, der zufaellig gueltiges JSON hinterlaesst.
    // Vor CR-GC-420 lief das in `pidAlive(undefined)` → `process.kill(undefined, 0)`
    // wirft TypeError (ERR_INVALID_ARG_TYPE), NICHT EPERM ⇒ „Prozess nachweislich weg"
    // ⇒ rmSync auf den Lock eines moeglicherweise lebenden Owners.
    writeFileSync(lockPath, JSON.stringify({ hostname: hostname(), startedAt: new Date().toISOString() }));
    expect(() => new StoreLock({ lockPath }).acquire()).toThrow(StoreOwnershipError);
    expect(existsSync(lockPath)).toBe(true); // nicht geklaut
  });

  it('behandelt einen unvollständigen Lock wie einen korrupten: erst nach der Gnadenfrist', () => {
    writeFileSync(lockPath, JSON.stringify({ pid: process.pid })); // hostname/startedAt fehlen
    expect(() => new StoreLock({ lockPath }).acquire()).toThrow(StoreOwnershipError);
    age(60_000); // ueber STALE_CORRUPT_MS hinaus
    const lock = new StoreLock({ lockPath });
    expect(() => lock.acquire()).not.toThrow();
    lock.release();
  });

  it('lässt eine nicht-numerische pid nicht als „Prozess ist tot" durchgehen', () => {
    writeFileSync(
      lockPath,
      JSON.stringify({ pid: '4242', hostname: hostname(), startedAt: new Date().toISOString() }),
    );
    expect(() => new StoreLock({ lockPath }).acquire()).toThrow(StoreOwnershipError);
    expect(existsSync(lockPath)).toBe(true);
  });

  it('status.ts liest denselben Vertrag: ein unvollständiger Lock ist kein laufender Host', () => {
    writeFileSync(lockPath, JSON.stringify({ pid: process.pid, hostname: hostname() })); // kein startedAt
    expect(readHostStatus(dir, { pidAlive: () => true, hostnameImpl: hostname }).state).toBe('stale');
  });

  /**
   * CR-GC-620 — der Lock sagt, WOMIT der Owner gebootet hat, nicht nur unter welcher Nummer.
   *
   * Eine Paketnummer identifiziert ein Release, keinen Build: `npm run build` macht
   * `rm -rf dist && tsc` und laesst sie stehen. Gemessen 2026-09-23: ein Host hielt elf Stunden
   * lang den Modulgraphen geloeschter Dateien, und `status` meldete `Version OK`.
   */
  describe('Boot-Stempel im Lock (CR-GC-620)', () => {
    it('schreibt codeRoot, Code-mtime und die contracts-Version in den Lock', () => {
      const lockPath = join(dir, 'owner.lock');
      const lock = new StoreLock({ lockPath });
      lock.acquire();
      try {
        const geschrieben = JSON.parse(readFileSync(lockPath, 'utf8')) as {
          version?: string; boot?: { codeRoot: string; codeMtimeMs: number; contracts?: string };
        };
        expect(geschrieben.version).toBe(paketStand().version);
        expect(geschrieben.boot?.codeRoot).toBe(codeRootDir(paketStand().wurzel));
        expect(geschrieben.boot?.codeMtimeMs).toBeGreaterThan(0);
        expect(geschrieben.boot?.contracts).toBe(installierteContracts());
      } finally {
        lock.release();
      }
    });

    it('misst die NEUESTE Aenderung unter dem Verzeichnis, auch in Unterordnern', () => {
      const wurzel = join(dir, 'code');
      mkdirSync(join(wurzel, 'tief'), { recursive: true });
      writeFileSync(join(wurzel, 'a.js'), 'a');
      writeFileSync(join(wurzel, 'tief', 'b.js'), 'b');
      const alt = neuesteAenderung(wurzel);
      expect(alt).toBeGreaterThan(0);
      // Eine Datei im Unterordner anfassen — genau der Fall eines `tsc`-Laufs.
      const spaeter = new Date(Date.now() + 60_000);
      utimesSync(join(wurzel, 'tief', 'b.js'), spaeter, spaeter);
      expect(neuesteAenderung(wurzel)).toBeGreaterThan(alt);
      // Nicht lesbar heisst 0 — die Abwesenheit eines Messwerts, nicht „unveraendert".
      expect(neuesteAenderung(join(dir, 'gibtsnicht'))).toBe(0);
    });

    it('nennt das Verzeichnis, aus dem der laufende Code geladen wurde', () => {
      const root = codeRootDir(paketStand().wurzel);
      // `src` im Dev-Baum, `dist` im veroeffentlichten Paket — nie die Paketwurzel selbst.
      expect(['src', 'dist']).toContain(root.split('/').pop());
      expect(bootStempel().codeRoot).toBe(root);
    });
  });
});