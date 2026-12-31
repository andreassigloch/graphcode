// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-offene-punkte → src/loop/next-step.ts#OffenePunkteSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { OffenePunkteSchema as S } from '../../src/loop/next-step.js';

const INHALT_HASH = '11ba9da51ee4d2ea1c8c1402b74f2a7da3492b8a1b5990f4b0dc879f013c04a6';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-offene-punkte', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([{"ruleId":"beispiel","satz":"beispiel","genannt":1,"marke":"SRR"}])).toEqual([{"ruleId":"beispiel","satz":"beispiel","genannt":1,"marke":"SRR"}]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse([{"satz":"beispiel","genannt":1,"marke":"SRR"}]).success).toBe(false);
  });
  it("[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":12345,"satz":"beispiel","genannt":1,"marke":"SRR"}]).success).toBe(false);
  });
  it("[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"","satz":"beispiel","genannt":1,"marke":"SRR"}])).toEqual([{"ruleId":"","satz":"beispiel","genannt":1,"marke":"SRR"}]);
  });
  it("[]: lehnt ab ohne satz", () => {
    expect(S.safeParse([{"ruleId":"beispiel","genannt":1,"marke":"SRR"}]).success).toBe(false);
  });
  it("[]: lehnt ab: satz mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","satz":12345,"genannt":1,"marke":"SRR"}]).success).toBe(false);
  });
  it("[].satz: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"ruleId":"beispiel","satz":"","genannt":1,"marke":"SRR"}])).toEqual([{"ruleId":"beispiel","satz":"","genannt":1,"marke":"SRR"}]);
  });
  it("[]: lehnt ab ohne genannt", () => {
    expect(S.safeParse([{"ruleId":"beispiel","satz":"beispiel","marke":"SRR"}]).success).toBe(false);
  });
  it("[]: lehnt ab: genannt mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","satz":"beispiel","genannt":"__falsch__","marke":"SRR"}]).success).toBe(false);
  });
  it("[].genannt: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse([{"ruleId":"beispiel","satz":"beispiel","genannt":0,"marke":"SRR"}]).success).toBe(false);
  });
  it("[].genannt: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse([{"ruleId":"beispiel","satz":"beispiel","genannt":1,"marke":"SRR"}])).toEqual([{"ruleId":"beispiel","satz":"beispiel","genannt":1,"marke":"SRR"}]);
  });
  it("[].genannt: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse([{"ruleId":"beispiel","satz":"beispiel","genannt":1.5,"marke":"SRR"}]).success).toBe(false);
  });
  it("[]: lehnt ab ohne marke", () => {
    expect(S.safeParse([{"ruleId":"beispiel","satz":"beispiel","genannt":1}]).success).toBe(false);
  });
  it("[]: lehnt ab: marke mit falschem Typ", () => {
    expect(S.safeParse([{"ruleId":"beispiel","satz":"beispiel","genannt":1,"marke":12345}]).success).toBe(false);
  });
  it("[]: lehnt ab: marke außerhalb des Enums", () => {
    expect(S.safeParse([{"ruleId":"beispiel","satz":"beispiel","genannt":1,"marke":"__ausserhalb__"}]).success).toBe(false);
  });
  it("[].marke: nimmt null an", () => {
    expect(S.parse([{"ruleId":"beispiel","satz":"beispiel","genannt":1,"marke":null}])).toEqual([{"ruleId":"beispiel","satz":"beispiel","genannt":1,"marke":null}]);
  });
  it("[].marke: Werteliste unverändert", () => {
    expect(Object.values(bei([["element"],["shape","marke"],["innerType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["SRR","PDR","CDR","TRR","Bau"]);
  });
  it("[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse([{"ruleId":"beispiel","satz":"beispiel","genannt":1,"marke":"SRR","__zusatz__":1}]).success).toBe(false);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
