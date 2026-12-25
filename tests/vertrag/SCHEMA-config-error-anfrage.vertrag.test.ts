// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-config-error-anfrage → src/kernel/config.ts#ConfigErrorAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ConfigErrorAnfrageSchema as S } from '../../src/kernel/config.js';

const INHALT_HASH = '91d32c5ab7bfc4138c2eefe05fcf9dbd8bf30ad341ee55d6fe6ba950f5e95b61';

describe('Vertrag SCHEMA-config-error-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"path":"beispiel","message":"beispiel"})).toEqual({"path":"beispiel","message":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne path", () => {
    expect(S.safeParse({"message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: path mit falschem Typ", () => {
    expect(S.safeParse({"path":12345,"message":"beispiel"}).success).toBe(false);
  });
  it("path: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"path":"","message":"beispiel"})).toEqual({"path":"","message":"beispiel"});
  });
  it("lehnt ab ohne message", () => {
    expect(S.safeParse({"path":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: message mit falschem Typ", () => {
    expect(S.safeParse({"path":"beispiel","message":12345}).success).toBe(false);
  });
  it("message: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"path":"beispiel","message":""})).toEqual({"path":"beispiel","message":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
