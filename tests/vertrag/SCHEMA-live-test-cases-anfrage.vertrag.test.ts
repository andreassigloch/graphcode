// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-live-test-cases-anfrage → src/kernel/conformance.ts#LiveTestCasesAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { LiveTestCasesAnfrageSchema as S } from '../../src/kernel/conformance.js';

const INHALT_HASH = 'c58fa05bc48204e645c99d2cefe91ae9fa55f752fffcba3c7e2f0e3fb9366a60';

describe('Vertrag SCHEMA-live-test-cases-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"source":"beispiel","fileName":"beispiel"})).toEqual({"source":"beispiel","fileName":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne source", () => {
    expect(S.safeParse({"fileName":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: source mit falschem Typ", () => {
    expect(S.safeParse({"source":12345,"fileName":"beispiel"}).success).toBe(false);
  });
  it("source: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"source":"","fileName":"beispiel"})).toEqual({"source":"","fileName":"beispiel"});
  });
  it("lehnt ab ohne fileName", () => {
    expect(S.safeParse({"source":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: fileName mit falschem Typ", () => {
    expect(S.safeParse({"source":"beispiel","fileName":12345}).success).toBe(false);
  });
  it("fileName: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"source":"beispiel","fileName":""})).toEqual({"source":"beispiel","fileName":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
