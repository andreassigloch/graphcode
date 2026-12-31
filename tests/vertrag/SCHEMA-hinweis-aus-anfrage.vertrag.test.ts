// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-hinweis-aus-anfrage → src/loop/umbau-ausloeser.ts#HinweisAusAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HinweisAusAnfrageSchema as S } from '../../src/loop/umbau-ausloeser.js';

const INHALT_HASH = '1f321218fd10bec7293eabf7c2203aa6f1c9cc58184cb823a340bb6083678842';

describe('Vertrag SCHEMA-hinweis-aus-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne befunde", () => {
    expect(S.safeParse({"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: befunde mit falschem Typ", () => {
    expect(S.safeParse({"befunde":"__falsch__","graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("befunde[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"befunde":["__falsch__"],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("befunde[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse({"befunde":[{"elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("befunde[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse({"befunde":[{"ruleId":12345,"elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("befunde[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"befunde":[{"ruleId":"","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"befunde":[{"ruleId":"","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("befunde[]: nimmt an ohne elementId (optional)", () => {
    expect(S.parse({"befunde":[{"ruleId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"befunde":[{"ruleId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("befunde[]: lehnt ab: elementId mit falschem Typ", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":12345}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("befunde[].elementId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"befunde":[{"ruleId":"beispiel","elementId":""}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"befunde":[{"ruleId":"beispiel","elementId":""}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("befunde: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"befunde":[],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"befunde":[],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("lehnt ab ohne graphVersion", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":"__falsch__","letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab ohne letzterAufruf", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1}).success).toBe(false);
  });
  it("lehnt ab: letzterAufruf mit falschem Typ", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":"__falsch__"}).success).toBe(false);
  });
  it("letzterAufruf: nimmt null an", () => {
    expect(S.parse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":null})).toEqual({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":null});
  });
  it("letzterAufruf: lehnt ab ohne graphVersion", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("letzterAufruf: lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":"__falsch__","befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("letzterAufruf: lehnt ab ohne befunde", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1}}).success).toBe(false);
  });
  it("letzterAufruf: lehnt ab: befunde mit falschem Typ", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":"__falsch__"}}).success).toBe(false);
  });
  it("letzterAufruf.befunde[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":["__falsch__"]}}).success).toBe(false);
  });
  it("letzterAufruf.befunde[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("letzterAufruf.befunde[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":12345,"elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("letzterAufruf.befunde[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"","elementId":"beispiel"}]}})).toEqual({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"","elementId":"beispiel"}]}});
  });
  it("letzterAufruf.befunde[]: lehnt ab ohne elementId", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel"}]}}).success).toBe(false);
  });
  it("letzterAufruf.befunde[]: lehnt ab: elementId mit falschem Typ", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":12345}]}}).success).toBe(false);
  });
  it("letzterAufruf.befunde[].elementId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":""}]}})).toEqual({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":""}]}});
  });
  it("letzterAufruf.befunde[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel","__zusatz__":1}]}}).success).toBe(false);
  });
  it("letzterAufruf.befunde: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[]}})).toEqual({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[]}});
  });
  it("letzterAufruf: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"__zusatz__":1}}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"graphVersion":1,"letzterAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]},"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
