/**
 * Die Lebensprobe: laeuft der Prozess zu einer vermerkten Nummer (REQ-prozess-lebensprobe).
 * @author andreas@siglochconsulting
 */
import { describe, it, expect } from 'vitest';
import { spawnSync } from 'node:child_process';
import { isAlive } from '../src/kernel/store-lock.js';

describe('Lebensprobe', () => {
  it('meldet den laufenden Prozess als lebend', () => {
    expect(isAlive(process.pid)).toBe(true);
  });

  it('meldet einen beendeten Prozess als tot', () => {
    const beendet = spawnSync(process.execPath, ['-e', '']).pid;
    expect(isAlive(beendet)).toBe(false);
  });

  it('haelt eine Nummer, die keine positive Ganzzahl ist, fuer lebend: sie gibt nichts zur Uebernahme frei', () => {
    for (const pid of [0, -1, 1.5, Number.NaN]) expect(isAlive(pid)).toBe(true);
  });
});
