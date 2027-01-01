// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-graph-expand-antwort → src/surface/read.ts#GraphExpandAnswerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphExpandAnswerSchema as S } from '../../src/surface/read.js';

const INHALT_HASH = '7dd9f651b227f8850afc8959f58ccd75549bd30d9133b4f94312b32f0d1bc097';

describe('Vertrag SCHEMA-graph-expand-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"handle":"beispiel"})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"handle":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne formatE", () => {
    expect(S.safeParse({"nodeCount":1,"edgeCount":1,"handle":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: formatE mit falschem Typ", () => {
    expect(S.safeParse({"formatE":12345,"nodeCount":1,"edgeCount":1,"handle":"beispiel"}).success).toBe(false);
  });
  it("formatE: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"","nodeCount":1,"edgeCount":1,"handle":"beispiel"})).toEqual({"formatE":"","nodeCount":1,"edgeCount":1,"handle":"beispiel"});
  });
  it("lehnt ab ohne nodeCount", () => {
    expect(S.safeParse({"formatE":"beispiel","edgeCount":1,"handle":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: nodeCount mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":"__falsch__","edgeCount":1,"handle":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab ohne edgeCount", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"handle":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: edgeCount mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":"__falsch__","handle":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab ohne handle", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1}).success).toBe(false);
  });
  it("lehnt ab: handle mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"handle":12345}).success).toBe(false);
  });
  it("handle: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"handle":""})).toEqual({"formatE":"beispiel","nodeCount":1,"edgeCount":1,"handle":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
