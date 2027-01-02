// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-register-emitters-anfrage → src/surface/emit.ts#RegisterEmittersAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RegisterEmittersAnfrageSchema as S } from '../../src/surface/emit.js';

const INHALT_HASH = '74f5de5ed32caf9bcfae523a599a08afe1928655847e1e9297e644b4888ef167';

const fn = (): number => 1;

describe('Vertrag SCHEMA-register-emitters-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"hooks":{"registerHook":fn},"onEvent":fn})).toEqual({"hooks":{"registerHook":expect.any(Function)},"onEvent":expect.any(Function)});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne hooks", () => {
    expect(S.safeParse({"onEvent":fn}).success).toBe(false);
  });
  it("lehnt ab: hooks mit falschem Typ", () => {
    expect(S.safeParse({"hooks":"__falsch__","onEvent":fn}).success).toBe(false);
  });
  it("hooks: lehnt ab ohne registerHook", () => {
    expect(S.safeParse({"hooks":{},"onEvent":fn}).success).toBe(false);
  });
  it("hooks: lehnt ab: registerHook mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":"__falsch__"},"onEvent":fn}).success).toBe(false);
  });
  it("nimmt an ohne onEvent (optional)", () => {
    expect(S.parse({"hooks":{"registerHook":fn}})).toEqual({"hooks":{"registerHook":expect.any(Function)}});
  });
  it("lehnt ab: onEvent mit falschem Typ", () => {
    expect(S.safeParse({"hooks":{"registerHook":fn},"onEvent":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
