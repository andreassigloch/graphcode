// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-group-violations-antwort → src/kernel/evaluation.ts#GroupViolationsByRuleAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GroupViolationsByRuleAntwortSchema as S } from '../../src/kernel/evaluation.js';

const INHALT_HASH = 'b65183dfa977f720d47c298b25636dbf043f6053d690535a5d7dbe66acbe7af6';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-group-violations-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel","elements":["beispiel"]}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel","elements":["beispiel"]}]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse([{"severity":"error","message":"beispiel","fixHint":"beispiel","elements":["beispiel"]}]).success).toBe(false);
  });
  it("[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":12345,"severity":"error","message":"beispiel","fixHint":"beispiel","elements":["beispiel"]}]).success).toBe(false);
  });
  it("[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"","severity":"error","message":"beispiel","fixHint":"beispiel","elements":["beispiel"]}])).toEqual([{"ruleId":"","severity":"error","message":"beispiel","fixHint":"beispiel","elements":["beispiel"]}]);
  });
  it("[]: lehnt ab ohne severity", () => {
    expect(S.safeParse([{"ruleId":"beispiel","message":"beispiel","fixHint":"beispiel","elements":["beispiel"]}]).success).toBe(false);
  });
  it("[]: lehnt ab: severity mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":12345,"message":"beispiel","fixHint":"beispiel","elements":["beispiel"]}]).success).toBe(false);
  });
  it("[]: lehnt ab: severity außerhalb des Enums", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"__ausserhalb__","message":"beispiel","fixHint":"beispiel","elements":["beispiel"]}]).success).toBe(false);
  });
  it("[].severity: Werteliste unverändert", () => {
    expect(Object.values(bei([["element"],["shape","severity"]])._zod.def.entries as Record<string, unknown>)).toEqual(["error","warning","info"]);
  });
  it("[]: lehnt ab ohne message", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","fixHint":"beispiel","elements":["beispiel"]}]).success).toBe(false);
  });
  it("[]: lehnt ab: message mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","message":12345,"fixHint":"beispiel","elements":["beispiel"]}]).success).toBe(false);
  });
  it("[].message: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"","fixHint":"beispiel","elements":["beispiel"]}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"","fixHint":"beispiel","elements":["beispiel"]}]);
  });
  it("[]: nimmt an ohne fixHint (optional)", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"beispiel","elements":["beispiel"]}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"beispiel","elements":["beispiel"]}]);
  });
  it("[]: lehnt ab: fixHint mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":12345,"elements":["beispiel"]}]).success).toBe(false);
  });
  it("[].fixHint: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"","elements":["beispiel"]}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"","elements":["beispiel"]}]);
  });
  it("[]: lehnt ab ohne elements", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel"}]).success).toBe(false);
  });
  it("[]: lehnt ab: elements mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel","elements":"__falsch__"}]).success).toBe(false);
  });
  it("[].elements[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel","elements":[12345]}]).success).toBe(false);
  });
  it("[].elements[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel","elements":[""]}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel","elements":[""]}]);
  });
  it("[].elements: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel","elements":[]}])).toEqual([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel","elements":[]}]);
  });
  it("[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse([{"ruleId":"beispiel","severity":"error","message":"beispiel","fixHint":"beispiel","elements":["beispiel"],"__zusatz__":1}]).success).toBe(false);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
