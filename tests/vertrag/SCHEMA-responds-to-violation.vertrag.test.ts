// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-responds-to-violation → src/projections/trajectory.ts#RespondsToViolationSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RespondsToViolationSchema as S } from '../../src/projections/trajectory.js';

const INHALT_HASH = '69fbb0eac7378f6e08d4105d1d0aa6ced34d968e3a7abfb3dd37c9673bab8145';

describe('Vertrag SCHEMA-responds-to-violation', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"ruleId":"beispiel","elementId":"beispiel"})).toEqual({"ruleId":"beispiel","elementId":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne ruleId", () => {
    expect(S.safeParse({"elementId":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse({"ruleId":12345,"elementId":"beispiel"}).success).toBe(false);
  });
  it("ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"ruleId":"","elementId":"beispiel"})).toEqual({"ruleId":"","elementId":"beispiel"});
  });
  it("nimmt an ohne elementId (optional)", () => {
    expect(S.parse({"ruleId":"beispiel"})).toEqual({"ruleId":"beispiel"});
  });
  it("lehnt ab: elementId mit falschem Typ", () => {
    expect(S.safeParse({"ruleId":"beispiel","elementId":12345}).success).toBe(false);
  });
  it("elementId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"ruleId":"beispiel","elementId":""})).toEqual({"ruleId":"beispiel","elementId":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
