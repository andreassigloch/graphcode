// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-trajectory-stamps → src/projections/trajectory.ts#TrajectoryStampsSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { TrajectoryStampsSchema as S } from '../../src/projections/trajectory.js';

const INHALT_HASH = '8734fba2578a00dfc6dbd896cca44439ad221d7535f869114c5ba6e4e41faeae';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-trajectory-stamps', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne respondsTo (optional)", () => {
    expect(S.parse({"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("lehnt ab: respondsTo mit falschem Typ", () => {
    expect(S.safeParse({"respondsTo":"__falsch__","trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("respondsTo[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"respondsTo":["__falsch__"],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("respondsTo[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse({"respondsTo":[{"elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("respondsTo[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":12345,"elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("respondsTo[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("respondsTo[]: nimmt an ohne elementId (optional)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("respondsTo[]: lehnt ab: elementId mit falschem Typ", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":12345}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("respondsTo[].elementId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":""}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":""}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("respondsTo: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"respondsTo":[],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("nimmt an ohne trigger (optional)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("lehnt ab: trigger mit falschem Typ", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":12345,"consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: trigger außerhalb des Enums", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"__ausserhalb__","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("trigger: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","trigger"],["innerType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["human-order","agent-round"]);
  });
  it("nimmt an ohne consultedTools (optional)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("lehnt ab: consultedTools mit falschem Typ", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":"__falsch__","editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("consultedTools[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":[12345],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("consultedTools[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":[""],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":[""],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("consultedTools: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":[],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":[],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("nimmt an ohne editSource (optional)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"});
  });
  it("lehnt ab: editSource mit falschem Typ", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":12345,"codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: editSource außerhalb des Enums", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"__ausserhalb__","codeState":{"head":"beispiel","dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("editSource: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","editSource"],["innerType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["suggestion-template","authored"]);
  });
  it("nimmt an ohne codeState (optional)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","skill":"beispiel"});
  });
  it("lehnt ab: codeState mit falschem Typ", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":"__falsch__","skill":"beispiel"}).success).toBe(false);
  });
  it("codeState: lehnt ab ohne head", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("codeState: lehnt ab: head mit falschem Typ", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":12345,"dirty":true},"skill":"beispiel"}).success).toBe(false);
  });
  it("codeState.head: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"","dirty":true},"skill":"beispiel"})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"","dirty":true},"skill":"beispiel"});
  });
  it("codeState: lehnt ab ohne dirty", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel"},"skill":"beispiel"}).success).toBe(false);
  });
  it("codeState: lehnt ab: dirty mit falschem Typ", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":"__falsch__"},"skill":"beispiel"}).success).toBe(false);
  });
  it("nimmt an ohne skill (optional)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true}})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true}});
  });
  it("lehnt ab: skill mit falschem Typ", () => {
    expect(S.safeParse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":12345}).success).toBe(false);
  });
  it("skill: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":""})).toEqual({"respondsTo":[{"ruleId":"beispiel","elementId":"beispiel"}],"trigger":"human-order","consultedTools":["beispiel"],"editSource":"suggestion-template","codeState":{"head":"beispiel","dirty":true},"skill":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
