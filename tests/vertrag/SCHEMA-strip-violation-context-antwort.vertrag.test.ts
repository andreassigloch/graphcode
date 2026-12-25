// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-strip-violation-context-antwort → src/kernel/evaluation.ts#StripViolationContextAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { StripViolationContextAntwortSchema as S } from '../../src/kernel/evaluation.js';

const INHALT_HASH = '79eb4acf98a59e617b06fbff0fd6c0cd1a60a3855e86b656150ffce62df2c252';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-strip-violation-context-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"beispiel","elementId":"beispiel","fixHint":"beispiel"}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"beispiel","elementId":"beispiel","fixHint":"beispiel"}]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse([{"severity":"error","message":"beispiel","elementId":"beispiel","fixHint":"beispiel"}]).success).toBe(false);
  });
  it("[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":12345,"severity":"error","message":"beispiel","elementId":"beispiel","fixHint":"beispiel"}]).success).toBe(false);
  });
  it("[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"","severity":"error","message":"beispiel","elementId":"beispiel","fixHint":"beispiel"}])).toEqual([{"ruleId":"","severity":"error","message":"beispiel","elementId":"beispiel","fixHint":"beispiel"}]);
  });
  it("[]: lehnt ab ohne severity", () => {
    expect(S.safeParse([{"ruleId":"beispiel","message":"beispiel","elementId":"beispiel","fixHint":"beispiel"}]).success).toBe(false);
  });
  it("[]: lehnt ab: severity mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":12345,"message":"beispiel","elementId":"beispiel","fixHint":"beispiel"}]).success).toBe(false);
  });
  it("[]: lehnt ab: severity außerhalb des Enums", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"__ausserhalb__","message":"beispiel","elementId":"beispiel","fixHint":"beispiel"}]).success).toBe(false);
  });
  it("[].severity: Werteliste unverändert", () => {
    expect(Object.values(bei([["element"],["shape","severity"]])._zod.def.entries as Record<string, unknown>)).toEqual(["error","warning","info"]);
  });
  it("[]: lehnt ab ohne message", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","elementId":"beispiel","fixHint":"beispiel"}]).success).toBe(false);
  });
  it("[]: lehnt ab: message mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","message":12345,"elementId":"beispiel","fixHint":"beispiel"}]).success).toBe(false);
  });
  it("[].message: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"","elementId":"beispiel","fixHint":"beispiel"}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"","elementId":"beispiel","fixHint":"beispiel"}]);
  });
  it("[]: nimmt an ohne elementId (optional)", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel"}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel"}]);
  });
  it("[]: lehnt ab: elementId mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","message":"beispiel","elementId":12345,"fixHint":"beispiel"}]).success).toBe(false);
  });
  it("[].elementId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"beispiel","elementId":"","fixHint":"beispiel"}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"beispiel","elementId":"","fixHint":"beispiel"}]);
  });
  it("[]: nimmt an ohne fixHint (optional)", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"beispiel","elementId":"beispiel"}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"beispiel","elementId":"beispiel"}]);
  });
  it("[]: lehnt ab: fixHint mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","message":"beispiel","elementId":"beispiel","fixHint":12345}]).success).toBe(false);
  });
  it("[].fixHint: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"beispiel","elementId":"beispiel","fixHint":""}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"beispiel","elementId":"beispiel","fixHint":""}]);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
