// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-sicht-bild → packages/graph-api-core/src/sicht.ts#SichtBildSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SichtBildSchema as S } from '@sigloch/graph-api-core';

const INHALT_HASH = 'd2bee0afefbf273bf37fc136e954e4cb670602e8efeabf484a7cf31228f721b0';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-sicht-bild', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]})).toEqual({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne svg", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: svg mit falschem Typ", () => {
    expect(S.safeParse({"svg":12345,"staende":[{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("svg: lehnt ab: Text verletzt die Regel /^<svg/", () => {
    expect(S.safeParse({"svg":"!","staende":[{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab ohne staende", () => {
    expect(S.safeParse({"svg":"<svg","fehlend":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: staende mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":"__falsch__","fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]})).toEqual({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 1): lehnt ab: Tupel zu kurz", () => {
    expect(S.safeParse({"svg":"<svg","staende":[],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"svg":"<svg","staende":["__falsch__"],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0]: lehnt ab ohne name", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":12345,"art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0].name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0].name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"x","art":"heute"}],"fehlend":["beispiel"]})).toEqual({"svg":"<svg","staende":[{"name":"x","art":"heute"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 1)[0]: lehnt ab ohne art", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0]: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":12345}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0]: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"__ausserhalb__"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0].art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","staende"],["options",0],["items",0],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["heute","commit","gespeichert"]);
  });
  it("staende (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]})).toEqual({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[0]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"svg":"<svg","staende":["__falsch__",{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0]: lehnt ab ohne name", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"art":"heute"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":12345,"art":"heute"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0].name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"","art":"heute"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0].name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"x","art":"heute"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]})).toEqual({"svg":"<svg","staende":[{"name":"x","art":"heute"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[0]: lehnt ab ohne art", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0]: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":12345},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0]: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"__ausserhalb__"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0].art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","staende"],["options",1],["items",0],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["heute","commit","gespeichert"]);
  });
  it("staende (Variante 2)[1] (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]})).toEqual({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"heute"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[1] (Variante 1): lehnt ab ohne name", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":12345,"art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"","art":"heute"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"x","art":"heute"}],"fehlend":["beispiel"]})).toEqual({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"x","art":"heute"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[1] (Variante 1): lehnt ab ohne art", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":12345}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"__ausserhalb__"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","staende"],["options",1],["items",1],["options",0],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["heute","commit","gespeichert"]);
  });
  it("staende (Variante 2)[1] (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"vorschlag","vorschlag":"offen"}],"fehlend":["beispiel"]})).toEqual({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"vorschlag","vorschlag":"offen"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab ohne name", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"art":"vorschlag","vorschlag":"offen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":12345,"art":"vorschlag","vorschlag":"offen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"","art":"vorschlag","vorschlag":"offen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"x","art":"vorschlag","vorschlag":"offen"}],"fehlend":["beispiel"]})).toEqual({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"x","art":"vorschlag","vorschlag":"offen"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab ohne art", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","vorschlag":"offen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":12345,"vorschlag":"offen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"__ausserhalb__","vorschlag":"offen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","staende"],["options",1],["items",1],["options",1],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["vorschlag"]);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab ohne vorschlag", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"vorschlag"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab: vorschlag mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"vorschlag","vorschlag":12345}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab: vorschlag außerhalb des Enums", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"vorschlag","vorschlag":"__ausserhalb__"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2).vorschlag: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","staende"],["options",1],["items",1],["options",1],["shape","vorschlag"]])._zod.def.entries as Record<string, unknown>)).toEqual(["offen","uebernommen"]);
  });
  it("lehnt ab ohne fehlend", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}]}).success).toBe(false);
  });
  it("lehnt ab: fehlend mit falschem Typ", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":"__falsch__"}).success).toBe(false);
  });
  it("fehlend[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":[12345]}).success).toBe(false);
  });
  it("fehlend[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":[""]}).success).toBe(false);
  });
  it("fehlend[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":["x"]})).toEqual({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":["x"]});
  });
  it("fehlend: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":[]})).toEqual({"svg":"<svg","staende":[{"name":"beispiel","art":"heute"}],"fehlend":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
