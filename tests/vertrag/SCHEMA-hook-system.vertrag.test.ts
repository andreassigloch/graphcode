// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-hook-system → src/kernel/hooks.ts#HookSystemHandle. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HookSystemHandle as S } from '../../src/kernel/hooks.js';

const INHALT_HASH = '0b7e11a3f65052273df65e6192b679e81045fd15a2533c35d66d00b6b7d16a11';

const fn = (): number => 1;

describe('Vertrag SCHEMA-hook-system', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn})).toEqual({"registerHook":expect.any(Function),"runPreCommitHooks":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne registerHook", () => {
    expect(S.safeParse({"runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: registerHook mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":"__falsch__","runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne runPreCommitHooks", () => {
    expect(S.safeParse({"registerHook":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: runPreCommitHooks mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":"__falsch__","runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne runPostApplyHooks", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: runPostApplyHooks mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":"__falsch__","runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne runPostResetHooks", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: runPostResetHooks mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":"__falsch__","setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne setVersionSource", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: setVersionSource mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":"__falsch__","currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne currentVersion", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: currentVersion mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":"__falsch__","scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne scheduleNightlyBatch", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn}).success).toBe(false);
  });
  it("lehnt ab: scheduleNightlyBatch mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":"__falsch__"}).success).toBe(false);
  });
  it("nimmt an: unbekanntes Zusatzfeld (offenes Objekt)", () => {
    expect(S.parse({"registerHook":fn,"runPreCommitHooks":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn,"__zusatz__":1})).toEqual({"registerHook":expect.any(Function),"runPreCommitHooks":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function),"__zusatz__":1});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
