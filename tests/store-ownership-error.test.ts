/** CR-GC-1259 — ein zweiter Schreiber wird mit Halter und Lock-Pfad abgewiesen. */
import { describe, it, expect } from 'vitest';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { StoreLock, StoreOwnershipError } from '../src/kernel/store-lock.js';

describe('TEST-store-ownership-error: StoreOwnershipError (CR-GC-1259)', () => {
  it('traegt Halter, Lock-Pfad und eine Meldung, die beide nennt', () => {
    const dir = mkdtempSync(join(tmpdir(), 'gc-sperrfehler-'));
    const lockPath = join(dir, 'owner.lock');
    const halter = new StoreLock({ lockPath });
    halter.acquire();
    try {
      let fehler: unknown;
      try {
        new StoreLock({ lockPath }).acquire();
      } catch (err) {
        fehler = err;
      }
      expect(fehler).toBeInstanceOf(StoreOwnershipError);
      expect(fehler).toMatchObject({ name: 'StoreOwnershipError', lockPath, owner: { pid: process.pid } });
      expect((fehler as StoreOwnershipError).message).toContain(`pid ${process.pid}`);
      expect((fehler as StoreOwnershipError).message).toContain(lockPath);
    } finally {
      halter.release();
      rmSync(dir, { recursive: true, force: true });
    }
  });
});
