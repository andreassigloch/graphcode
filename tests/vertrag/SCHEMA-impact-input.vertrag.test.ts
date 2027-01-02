// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-impact-input → src/surface/read.ts#GraphImpactInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphImpactInputSchema as S } from '../../src/surface/read.js';

const INHALT_HASH = 'e51556ce9f6411f1f81b6b4636dd5b2f0155496cb690a3ef7f58e392451ec3f8';

describe('Vertrag SCHEMA-impact-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"uid":"beispiel","depth":0})).toEqual({"uid":"beispiel","depth":0});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne uid", () => {
    expect(S.safeParse({"depth":0}).success).toBe(false);
  });
  it("lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"uid":12345,"depth":0}).success).toBe(false);
  });
  it("uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"uid":"","depth":0})).toEqual({"uid":"","depth":0});
  });
  it("nimmt an ohne depth (optional)", () => {
    expect(S.parse({"uid":"beispiel"})).toEqual({"uid":"beispiel","depth":1});
  });
  it("lehnt ab: depth mit falschem Typ", () => {
    expect(S.safeParse({"uid":"beispiel","depth":"__falsch__"}).success).toBe(false);
  });
  it("depth: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"uid":"beispiel","depth":-1}).success).toBe(false);
  });
  it("depth: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"uid":"beispiel","depth":0})).toEqual({"uid":"beispiel","depth":0});
  });
  it("depth: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"uid":"beispiel","depth":0.5}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"uid":"beispiel","depth":0,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
