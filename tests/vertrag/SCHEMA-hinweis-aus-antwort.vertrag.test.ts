// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-hinweis-aus-antwort → src/loop/umbau-ausloeser.ts#HinweisAusAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HinweisAusAntwortSchema as S } from '../../src/loop/umbau-ausloeser.js';

const INHALT_HASH = 'f0f87c5b95184d1fa6688311ad9e6c8126ff5e10095aaf89ace01811dacd8bab';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-hinweis-aus-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"werkzeug":"graph_suggest","befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]})).toEqual({"werkzeug":"graph_suggest","befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]});
  });
  it("nimmt null an", () => {
    expect(S.parse(null)).toEqual(null);
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne werkzeug", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: werkzeug mit falschem Typ", () => {
    expect(S.safeParse({"werkzeug":12345,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: werkzeug außerhalb des Enums", () => {
    expect(S.safeParse({"werkzeug":"__ausserhalb__","befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}).success).toBe(false);
  });
  it("werkzeug: Werteliste unverändert", () => {
    expect(Object.values(bei([["innerType"],["shape","werkzeug"]])._zod.def.values as Record<string, unknown>)).toEqual(["graph_suggest"]);
  });
  it("lehnt ab ohne befunde", () => {
    expect(S.safeParse({"werkzeug":"graph_suggest"}).success).toBe(false);
  });
  it("lehnt ab: befunde mit falschem Typ", () => {
    expect(S.safeParse({"werkzeug":"graph_suggest","befunde":"__falsch__"}).success).toBe(false);
  });
  it("befunde[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"werkzeug":"graph_suggest","befunde":["__falsch__"]}).success).toBe(false);
  });
  it("befunde[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse({"werkzeug":"graph_suggest","befunde":[{"elementId":"beispiel"}]}).success).toBe(false);
  });
  it("befunde[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse({"werkzeug":"graph_suggest","befunde":[{"ruleId":12345,"elementId":"beispiel"}]}).success).toBe(false);
  });
  it("befunde[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"werkzeug":"graph_suggest","befunde":[{"ruleId":"","elementId":"beispiel"}]})).toEqual({"werkzeug":"graph_suggest","befunde":[{"ruleId":"","elementId":"beispiel"}]});
  });
  it("befunde[]: lehnt ab ohne elementId", () => {
    expect(S.safeParse({"werkzeug":"graph_suggest","befunde":[{"ruleId":"beispiel"}]}).success).toBe(false);
  });
  it("befunde[]: lehnt ab: elementId mit falschem Typ", () => {
    expect(S.safeParse({"werkzeug":"graph_suggest","befunde":[{"ruleId":"beispiel","elementId":12345}]}).success).toBe(false);
  });
  it("befunde[].elementId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"werkzeug":"graph_suggest","befunde":[{"ruleId":"beispiel","elementId":""}]})).toEqual({"werkzeug":"graph_suggest","befunde":[{"ruleId":"beispiel","elementId":""}]});
  });
  it("befunde[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"werkzeug":"graph_suggest","befunde":[{"ruleId":"beispiel","elementId":"beispiel","__zusatz__":1}]}).success).toBe(false);
  });
  it("befunde: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"werkzeug":"graph_suggest","befunde":[]})).toEqual({"werkzeug":"graph_suggest","befunde":[]});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"werkzeug":"graph_suggest","befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
