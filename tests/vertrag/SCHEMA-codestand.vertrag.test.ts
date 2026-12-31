// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-codestand → src/projections/trajectory.ts#CodeStandSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { CodeStandSchema as S } from '../../src/projections/trajectory.js';

const INHALT_HASH = 'bace83bc2fbc19994daecc914180c2a4fdc1c3e10e7f1f811a12571a547ebece';

describe('Vertrag SCHEMA-codestand', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"head":"beispiel","dirty":true})).toEqual({"head":"beispiel","dirty":true});
  });
  it("nimmt null an", () => {
    expect(S.parse(null)).toEqual(null);
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne head", () => {
    expect(S.safeParse({"dirty":true}).success).toBe(false);
  });
  it("lehnt ab: head mit falschem Typ", () => {
    expect(S.safeParse({"head":12345,"dirty":true}).success).toBe(false);
  });
  it("head: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"head":"","dirty":true})).toEqual({"head":"","dirty":true});
  });
  it("lehnt ab ohne dirty", () => {
    expect(S.safeParse({"head":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: dirty mit falschem Typ", () => {
    expect(S.safeParse({"head":"beispiel","dirty":"__falsch__"}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
