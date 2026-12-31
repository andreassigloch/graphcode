// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-hook-system → src/kernel/hooks.ts#HookSystemHandle. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HookSystemHandle as S } from '../../src/kernel/hooks.js';

const INHALT_HASH = '8fdb7780bba281c3944d39689a11d2ce16b8f08520eb692be4d5bf2f96833415';

const fn = (): number => 1;

describe('Vertrag SCHEMA-hook-system', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn})).toEqual({"registerHook":expect.any(Function),"preCommit":expect.any(Function),"runPostApplyHooks":expect.any(Function),"runPostResetHooks":expect.any(Function),"setVersionSource":expect.any(Function),"currentVersion":expect.any(Function),"scheduleNightlyBatch":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne registerHook", () => {
    expect(S.safeParse({"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: registerHook mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":"__falsch__","preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne preCommit", () => {
    expect(S.safeParse({"registerHook":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: preCommit mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":"__falsch__","runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne runPostApplyHooks", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: runPostApplyHooks mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":fn,"runPostApplyHooks":"__falsch__","runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne runPostResetHooks", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: runPostResetHooks mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":"__falsch__","setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne setVersionSource", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: setVersionSource mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":"__falsch__","currentVersion":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne currentVersion", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab: currentVersion mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":"__falsch__","scheduleNightlyBatch":fn}).success).toBe(false);
  });
  it("lehnt ab ohne scheduleNightlyBatch", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn}).success).toBe(false);
  });
  it("lehnt ab: scheduleNightlyBatch mit falschem Typ", () => {
    expect(S.safeParse({"registerHook":fn,"preCommit":fn,"runPostApplyHooks":fn,"runPostResetHooks":fn,"setVersionSource":fn,"currentVersion":fn,"scheduleNightlyBatch":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
