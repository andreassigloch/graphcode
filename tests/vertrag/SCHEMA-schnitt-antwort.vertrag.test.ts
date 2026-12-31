// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-schnitt-antwort → src/kernel/measure/working-set.ts#SchnittAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SchnittAntwortSchema as S } from '../../src/kernel/measure/working-set.js';

const INHALT_HASH = 'b2d586afc299640bbe3989373ac34cef0e7f7c0523e644d4a03e2ee41124eac1';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-schnitt-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"genommen":[0],"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"genommen":[0],"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne genommen", () => {
    expect(S.safeParse({"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("lehnt ab: genommen mit falschem Typ", () => {
    expect(S.safeParse({"genommen":"__falsch__","umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("genommen[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"genommen":["__falsch__"],"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("genommen[]: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"genommen":[-1],"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("genommen[]: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"genommen":[0],"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"genommen":[0],"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("genommen[]: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"genommen":[0.5],"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("genommen: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"genommen":[],"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"genommen":[],"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("lehnt ab ohne umfang", () => {
    expect(S.safeParse({"genommen":[0]}).success).toBe(false);
  });
  it("lehnt ab: umfang mit falschem Typ", () => {
    expect(S.safeParse({"genommen":[0],"umfang":"__falsch__"}).success).toBe(false);
  });
  it("umfang: lehnt ab ohne art", () => {
    expect(S.safeParse({"genommen":[0],"umfang":{"elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("umfang: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"genommen":[0],"umfang":{"art":12345,"elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("umfang: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"genommen":[0],"umfang":{"art":"__ausserhalb__","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("umfang.art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","umfang"],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["arbeitsmenge","ganzes-modell"]);
  });
  it("umfang: lehnt ab ohne elemente", () => {
    expect(S.safeParse({"genommen":[0],"umfang":{"art":"arbeitsmenge","ausserhalb":1}}).success).toBe(false);
  });
  it("umfang: lehnt ab: elemente mit falschem Typ", () => {
    expect(S.safeParse({"genommen":[0],"umfang":{"art":"arbeitsmenge","elemente":"__falsch__","ausserhalb":1}}).success).toBe(false);
  });
  it("umfang: lehnt ab ohne ausserhalb", () => {
    expect(S.safeParse({"genommen":[0],"umfang":{"art":"arbeitsmenge","elemente":1}}).success).toBe(false);
  });
  it("umfang: lehnt ab: ausserhalb mit falschem Typ", () => {
    expect(S.safeParse({"genommen":[0],"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":"__falsch__"}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
