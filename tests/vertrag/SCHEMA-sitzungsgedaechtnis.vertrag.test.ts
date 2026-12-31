// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-sitzungsgedaechtnis → src/loop/sitzungsgedaechtnis.ts#SitzungsgedaechtnisSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SitzungsgedaechtnisSchema as S } from '../../src/loop/sitzungsgedaechtnis.js';

const INHALT_HASH = 'c8de639da0c8f37d8199c492d2dc1158ea94c2ef178dd617e56b446f0cf5aa4c';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-sitzungsgedaechtnis', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne task", () => {
    expect(S.safeParse({"last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: task mit falschem Typ", () => {
    expect(S.safeParse({"task":12345,"last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: task außerhalb des Enums", () => {
    expect(S.safeParse({"task":"__ausserhalb__","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("task: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","task"]])._zod.def.entries as Record<string, unknown>)).toEqual(["kern","conops","trade","irr","fmea","plan","anforderungsqualitaet"]);
  });
  it("lehnt ab ohne last", () => {
    expect(S.safeParse({"task":"kern","deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: last mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":"__falsch__","deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("last: nimmt null an", () => {
    expect(S.parse({"task":"kern","last":null,"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":null,"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("last: lehnt ab ohne key", () => {
    expect(S.safeParse({"task":"kern","last":{"version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("last: lehnt ab: key mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":12345,"version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("last.key: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("last: lehnt ab ohne version", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("last: lehnt ab: version mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":"__falsch__","repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("last: lehnt ab ohne repeats", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("last: lehnt ab: repeats mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":"__falsch__"},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("last: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1,"__zusatz__":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab ohne deferred", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: deferred mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":"__falsch__","steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("deferred[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":[12345],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("deferred[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":[""],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":[""],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("deferred: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":[],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":[],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("lehnt ab ohne steerVerlauf", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: steerVerlauf mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":"__falsch__","steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":["__falsch__"],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[]: lehnt ab ohne key", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[]: lehnt ab: key mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":12345,"sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[].key: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("steerVerlauf[]: lehnt ab ohne sum", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[]: lehnt ab: sum mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":"__falsch__","terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[]: lehnt ab ohne terms", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[]: lehnt ab: terms mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":"__falsch__","version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[].terms[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":[12345],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[].terms[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":[""],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":[""],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("steerVerlauf[].terms: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":[],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":[],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("steerVerlauf[]: lehnt ab ohne version", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"]}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[]: lehnt ab: version mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":"__falsch__"}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1,"__zusatz__":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerVerlauf: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("lehnt ab ohne steerOptimum", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: steerOptimum mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":"__falsch__","genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerOptimum: nimmt null an", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":null,"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":null,"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("steerOptimum: lehnt ab ohne grund", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerOptimum: lehnt ab: grund mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":12345,"sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerOptimum: lehnt ab: grund außerhalb des Enums", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"__ausserhalb__","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerOptimum.grund: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","steerOptimum"],["innerType"],["shape","grund"]])._zod.def.entries as Record<string, unknown>)).toEqual(["kreis","plateau"]);
  });
  it("steerOptimum: lehnt ab ohne sum", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerOptimum: lehnt ab: sum mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":"__falsch__","terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerOptimum: lehnt ab ohne terms", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerOptimum: lehnt ab: terms mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":"__falsch__"},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerOptimum.terms[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":[12345]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("steerOptimum.terms[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":[""]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":[""]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("steerOptimum.terms: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":[]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":[]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("steerOptimum: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"],"__zusatz__":1},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab ohne genannt", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab: genannt mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":"__falsch__","suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("genannt: nimmt einen leeren Record an", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}});
  });
  it("genannt{}: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":"__falsch__"},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("lehnt ab ohne suggestAufruf", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1}}).success).toBe(false);
  });
  it("lehnt ab: suggestAufruf mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":"__falsch__"}).success).toBe(false);
  });
  it("suggestAufruf: nimmt null an", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":null})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":null});
  });
  it("suggestAufruf: lehnt ab ohne graphVersion", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("suggestAufruf: lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":"__falsch__","befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("suggestAufruf: lehnt ab ohne befunde", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1}}).success).toBe(false);
  });
  it("suggestAufruf: lehnt ab: befunde mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":"__falsch__"}}).success).toBe(false);
  });
  it("suggestAufruf.befunde[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":["__falsch__"]}}).success).toBe(false);
  });
  it("suggestAufruf.befunde[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("suggestAufruf.befunde[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":12345,"elementId":"beispiel"}]}}).success).toBe(false);
  });
  it("suggestAufruf.befunde[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"","elementId":"beispiel"}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"","elementId":"beispiel"}]}});
  });
  it("suggestAufruf.befunde[]: lehnt ab ohne elementId", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel"}]}}).success).toBe(false);
  });
  it("suggestAufruf.befunde[]: lehnt ab: elementId mit falschem Typ", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":12345}]}}).success).toBe(false);
  });
  it("suggestAufruf.befunde[].elementId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":""}]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":""}]}});
  });
  it("suggestAufruf.befunde[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel","__zusatz__":1}]}}).success).toBe(false);
  });
  it("suggestAufruf.befunde: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[]}})).toEqual({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[]}});
  });
  it("suggestAufruf: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}],"__zusatz__":1}}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"task":"kern","last":{"key":"beispiel","version":1,"repeats":1},"deferred":["beispiel"],"steerVerlauf":[{"key":"beispiel","sum":1,"terms":["beispiel"],"version":1}],"steerOptimum":{"grund":"kreis","sum":1,"terms":["beispiel"]},"genannt":{"beispiel":1},"suggestAufruf":{"graphVersion":1,"befunde":[{"ruleId":"beispiel","elementId":"beispiel"}]},"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
