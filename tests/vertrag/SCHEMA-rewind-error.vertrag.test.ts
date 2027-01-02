// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-rewind-error → src/surface/rewind.ts#RewindErrorSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RewindErrorSchema as S } from '../../src/surface/rewind.js';

const INHALT_HASH = '25399423f0b043ec1d302e413a55f721cd8f017cb4e7a1caf1931a07cdb1d729';

describe('Vertrag SCHEMA-rewind-error', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"name":"beispiel","message":"beispiel"})).toEqual({"name":"beispiel","message":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne name", () => {
    expect(S.safeParse({"message":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"name":12345,"message":"beispiel"}).success).toBe(false);
  });
  it("name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"","message":"beispiel"})).toEqual({"name":"","message":"beispiel"});
  });
  it("lehnt ab ohne message", () => {
    expect(S.safeParse({"name":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: message mit falschem Typ", () => {
    expect(S.safeParse({"name":"beispiel","message":12345}).success).toBe(false);
  });
  it("message: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"name":"beispiel","message":""})).toEqual({"name":"beispiel","message":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
