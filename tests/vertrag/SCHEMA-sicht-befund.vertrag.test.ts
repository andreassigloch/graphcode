// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-sicht-befund → packages/graph-api-core/src/sicht.ts#SichtBefundSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SichtBefundSchema as S } from '@sigloch/graph-api-core';

const INHALT_HASH = '8591d10c09470339f2c0d622df6c93f8f8fb4424ea03eddf2a4338767b0ab50e';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-sicht-befund', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne staende", () => {
    expect(S.safeParse({"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: staende mit falschem Typ", () => {
    expect(S.safeParse({"staende":"__falsch__","elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 1): lehnt ab: Tupel zu kurz", () => {
    expect(S.safeParse({"staende":[],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"staende":["__falsch__"],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0]: lehnt ab ohne name", () => {
    expect(S.safeParse({"staende":[{"art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":12345,"art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0].name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0].name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"x","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"x","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 1)[0]: lehnt ab ohne art", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0]: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":12345}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0]: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"__ausserhalb__"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 1)[0].art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","staende"],["options",0],["items",0],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["heute","commit","gespeichert"]);
  });
  it("staende (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[0]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"staende":["__falsch__",{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0]: lehnt ab ohne name", () => {
    expect(S.safeParse({"staende":[{"art":"heute"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":12345,"art":"heute"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0].name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"","art":"heute"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0].name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"x","art":"heute"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"x","art":"heute"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[0]: lehnt ab ohne art", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0]: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":12345},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0]: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"__ausserhalb__"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[0].art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","staende"],["options",1],["items",0],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["heute","commit","gespeichert"]);
  });
  it("staende (Variante 2)[1] (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[1] (Variante 1): lehnt ab ohne name", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":12345,"art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"},{"name":"x","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"},{"name":"x","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[1] (Variante 1): lehnt ab ohne art", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":12345}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"__ausserhalb__"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 1).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","staende"],["options",1],["items",1],["options",0],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["heute","commit","gespeichert"]);
  });
  it("staende (Variante 2)[1] (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"vorschlag","vorschlag":"offen"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"vorschlag","vorschlag":"offen"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab ohne name", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"art":"vorschlag","vorschlag":"offen"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":12345,"art":"vorschlag","vorschlag":"offen"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2).name: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"","art":"vorschlag","vorschlag":"offen"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2).name: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"},{"name":"x","art":"vorschlag","vorschlag":"offen"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"},{"name":"x","art":"vorschlag","vorschlag":"offen"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab ohne art", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","vorschlag":"offen"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":12345,"vorschlag":"offen"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"__ausserhalb__","vorschlag":"offen"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","staende"],["options",1],["items",1],["options",1],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["vorschlag"]);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab ohne vorschlag", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"vorschlag"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab: vorschlag mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"vorschlag","vorschlag":12345}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2): lehnt ab: vorschlag außerhalb des Enums", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"},{"name":"beispiel","art":"vorschlag","vorschlag":"__ausserhalb__"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("staende (Variante 2)[1] (Variante 2).vorschlag: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","staende"],["options",1],["items",1],["options",1],["shape","vorschlag"]])._zod.def.entries as Record<string, unknown>)).toEqual(["offen","uebernommen"]);
  });
  it("lehnt ab ohne elemente", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: elemente mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":"__falsch__","kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":["__falsch__"],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[]: lehnt ab ohne uid", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[]: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":12345,"type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].uid: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].uid: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"x","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"x","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[]: lehnt ab ohne type", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[]: lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":12345,"name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].type: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].type: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"x","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"x","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":12345,"zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[]: lehnt ab ohne zusammengeklappt", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[]: lehnt ab: zusammengeklappt mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":"__falsch__","in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[]: nimmt an ohne in (optional)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[]: lehnt ab: in mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":12345,"eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].in: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].in: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"x","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"x","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[]: nimmt an ohne eltern (optional)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":[],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[]: lehnt ab: eltern mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":"__falsch__","marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].eltern[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":[12345],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].eltern[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":[""],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].eltern[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["x"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["x"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[].eltern: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":[],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":[],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[]: lehnt ab ohne marke", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[]: lehnt ab: marke mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":12345,"darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[]: lehnt ab: marke außerhalb des Enums", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"__ausserhalb__","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].marke: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","elemente"],["element"],["shape","marke"]])._zod.def.entries as Record<string, unknown>)).toEqual(["hinzugekommen","weggefallen","geaendert","unveraendert"]);
  });
  it("elemente[]: nimmt an ohne darunter (optional)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen"}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen"}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[]: lehnt ab: darunter mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":"__falsch__"}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter: lehnt ab ohne hinzugekommen", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter: lehnt ab: hinzugekommen mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":"__falsch__","weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter.hinzugekommen: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":-1,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter.hinzugekommen: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[].darunter.hinzugekommen: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0.5,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter: lehnt ab ohne weggefallen", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter: lehnt ab: weggefallen mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":"__falsch__","geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter.weggefallen: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":-1,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter.weggefallen: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[].darunter.weggefallen: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0.5,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter: lehnt ab ohne geaendert", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter: lehnt ab: geaendert mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":"__falsch__"}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter.geaendert: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":-1}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente[].darunter.geaendert: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("elemente[].darunter.geaendert: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0.5}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("elemente: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("lehnt ab ohne kanten", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: kanten mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":"__falsch__","fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":["__falsch__"],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[]: lehnt ab ohne von", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[]: lehnt ab: von mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":12345,"nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].von: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].von: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"x","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"x","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("kanten[]: lehnt ab ohne nach", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[]: lehnt ab: nach mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":12345,"art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].nach: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].nach: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"x","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"x","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("kanten[]: lehnt ab ohne art", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[]: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":12345,"kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].art: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].art: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"x","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"x","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("kanten[]: lehnt ab ohne kennungen", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[]: lehnt ab: kennungen mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":"__falsch__","marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].kennungen[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":[12345],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].kennungen[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":[""],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].kennungen[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["x"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["x"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("kanten[].kennungen: lehnt ab: Liste mit 0 Elementen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":[],"marke":"hinzugekommen"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].kennungen: nimmt Liste mit 1 Elementen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["beispiel"]});
  });
  it("kanten[]: lehnt ab ohne marke", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"]}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[]: lehnt ab: marke mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":12345}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[]: lehnt ab: marke außerhalb des Enums", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"__ausserhalb__"}],"fehlend":["beispiel"]}).success).toBe(false);
  });
  it("kanten[].marke: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","kanten"],["element"],["shape","marke"]])._zod.def.entries as Record<string, unknown>)).toEqual(["hinzugekommen","weggefallen","geaendert","unveraendert"]);
  });
  it("kanten: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[],"fehlend":["beispiel"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[],"fehlend":["beispiel"]});
  });
  it("lehnt ab ohne fehlend", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}]}).success).toBe(false);
  });
  it("lehnt ab: fehlend mit falschem Typ", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":"__falsch__"}).success).toBe(false);
  });
  it("fehlend[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":[12345]}).success).toBe(false);
  });
  it("fehlend[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":[""]}).success).toBe(false);
  });
  it("fehlend[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["x"]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":["x"]});
  });
  it("fehlend: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":[]})).toEqual({"staende":[{"name":"beispiel","art":"heute"}],"elemente":[{"uid":"beispiel","type":"beispiel","name":"beispiel","zusammengeklappt":true,"in":"beispiel","eltern":["beispiel"],"marke":"hinzugekommen","darunter":{"hinzugekommen":0,"weggefallen":0,"geaendert":0}}],"kanten":[{"von":"beispiel","nach":"beispiel","art":"beispiel","kennungen":["beispiel"],"marke":"hinzugekommen"}],"fehlend":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
