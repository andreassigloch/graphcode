// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-hinweis-aus-anfrage → src/loop/umbau-ausloeser.ts#HinweisAusAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HinweisAusAnfrageSchema as S } from '../../src/loop/umbau-ausloeser.js';

const INHALT_HASH = '32329f6d33065cce89df11603db11a3565a7d072d70d12723d930851bbb6d88d';

describe('Vertrag SCHEMA-hinweis-aus-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([{"ruleId":"beispiel","elementId":"beispiel"}])).toEqual([{"ruleId":"beispiel","elementId":"beispiel"}]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse([{"elementId":"beispiel"}]).success).toBe(false);
  });
  it("[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":12345,"elementId":"beispiel"}]).success).toBe(false);
  });
  it("[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"","elementId":"beispiel"}])).toEqual([{"ruleId":"","elementId":"beispiel"}]);
  });
  it("[]: nimmt an ohne elementId (optional)", () => {
    expect(S.parse([{"ruleId":"beispiel"}])).toEqual([{"ruleId":"beispiel"}]);
  });
  it("[]: lehnt ab: elementId mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","elementId":12345}]).success).toBe(false);
  });
  it("[].elementId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"beispiel","elementId":""}])).toEqual([{"ruleId":"beispiel","elementId":""}]);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
