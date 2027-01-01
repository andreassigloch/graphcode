// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-store-lock-anfrage → src/kernel/store-lock.ts#StoreLockAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { StoreLockAnfrageSchema as S } from '../../src/kernel/store-lock.js';

const INHALT_HASH = '8bd2f65b9843e213c8a30e2fbf4ca45465a31091c0a1a02a47e4400882cbf407';

const fn = (): number => 1;

describe('Vertrag SCHEMA-store-lock-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"lockPath":"beispiel","onLockLost":fn})).toEqual({"lockPath":"beispiel","onLockLost":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne lockPath", () => {
    expect(S.safeParse({"onLockLost":fn}).success).toBe(false);
  });
  it("lehnt ab: lockPath mit falschem Typ", () => {
    expect(S.safeParse({"lockPath":12345,"onLockLost":fn}).success).toBe(false);
  });
  it("lockPath: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"lockPath":"","onLockLost":fn}).success).toBe(false);
  });
  it("lockPath: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"lockPath":"x","onLockLost":fn})).toEqual({"lockPath":"x","onLockLost":expect.any(Function)});
  });
  it("nimmt an ohne onLockLost (optional)", () => {
    expect(S.parse({"lockPath":"beispiel"})).toEqual({"lockPath":"beispiel"});
  });
  it("lehnt ab: onLockLost mit falschem Typ", () => {
    expect(S.safeParse({"lockPath":"beispiel","onLockLost":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
