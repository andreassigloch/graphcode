// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-hook-result → src/kernel/hooks.ts#HookResultSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HookResultSchema as S } from '../../src/kernel/hooks.js';

const INHALT_HASH = 'af02dd7ccaf45e3468fc23f8b690763fe75f00e478491505339491208fec4764';

describe('Vertrag SCHEMA-hook-result', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"hookId":"beispiel","block":true,"message":"beispiel"})).toEqual({"hookId":"beispiel","block":true,"message":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne hookId", () => {
    expect(S.safeParse({"block":true,"message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: hookId mit falschem Typ", () => {
    expect(S.safeParse({"hookId":12345,"block":true,"message":"beispiel"}).success).toBe(false);
  });
  it("hookId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hookId":"","block":true,"message":"beispiel"})).toEqual({"hookId":"","block":true,"message":"beispiel"});
  });
  it("nimmt an ohne block (optional)", () => {
    expect(S.parse({"hookId":"beispiel","message":"beispiel"})).toEqual({"hookId":"beispiel","message":"beispiel"});
  });
  it("lehnt ab: block mit falschem Typ", () => {
    expect(S.safeParse({"hookId":"beispiel","block":"__falsch__","message":"beispiel"}).success).toBe(false);
  });
  it("nimmt an ohne message (optional)", () => {
    expect(S.parse({"hookId":"beispiel","block":true})).toEqual({"hookId":"beispiel","block":true});
  });
  it("lehnt ab: message mit falschem Typ", () => {
    expect(S.safeParse({"hookId":"beispiel","block":true,"message":12345}).success).toBe(false);
  });
  it("message: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hookId":"beispiel","block":true,"message":""})).toEqual({"hookId":"beispiel","block":true,"message":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
