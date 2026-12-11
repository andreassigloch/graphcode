// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-import-doc-structure-input → src/surface/import-doc-tool.ts#ImportDocStructureInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ImportDocStructureInputSchema as S } from '../../src/surface/import-doc-tool.js';

const INHALT_HASH = 'a1debbc227d2c74c367b3f85aec05b035083960e90119ff1a9d1ba6cba5eb287';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-import-doc-structure-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel"}]})).toEqual({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne dokumenttyp", () => {
    expect(S.safeParse({"documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: dokumenttyp mit falschem Typ", () => {
    expect(S.safeParse({"dokumenttyp":12345,"documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: dokumenttyp außerhalb des Enums", () => {
    expect(S.safeParse({"dokumenttyp":"__ausserhalb__","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("dokumenttyp: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","dokumenttyp"]])._zod.def.entries as Record<string, unknown>)).toEqual(["datenblatt","betriebsanleitung","installationshandbuch","lastenheft"]);
  });
  it("lehnt ab ohne documents", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt"}).success).toBe(false);
  });
  it("lehnt ab: documents mit falschem Typ", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":"__falsch__"}).success).toBe(false);
  });
  it("documents[] (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel"}]})).toEqual({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel"}]});
  });
  it("documents[] (Variante 1): lehnt ab ohne art", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"id":"beispiel","filename":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 1): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":12345,"id":"beispiel","filename":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 1): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"__ausserhalb__","id":"beispiel","filename":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 1).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","documents"],["element"],["options",0],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["text"]);
  });
  it("documents[] (Variante 1): lehnt ab ohne id", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"text","filename":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 1): lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":12345,"filename":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 1).id: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"","filename":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 1).id: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"x","filename":"beispiel","text":"beispiel"}]})).toEqual({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"x","filename":"beispiel","text":"beispiel"}]});
  });
  it("documents[] (Variante 1): lehnt ab ohne filename", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 1): lehnt ab: filename mit falschem Typ", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":12345,"text":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 1).filename: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"","text":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 1).filename: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"x","text":"beispiel"}]})).toEqual({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"x","text":"beispiel"}]});
  });
  it("documents[] (Variante 1): lehnt ab ohne text", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 1): lehnt ab: text mit falschem Typ", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":12345}]}).success).toBe(false);
  });
  it("documents[] (Variante 1).text: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":""}]})).toEqual({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":""}]});
  });
  it("documents[] (Variante 1): lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel","__zusatz__":1}]}).success).toBe(false);
  });
  it("documents[] (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"beispiel","base64":"beispiel"}]})).toEqual({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"beispiel","base64":"beispiel"}]});
  });
  it("documents[] (Variante 2): lehnt ab ohne art", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"id":"beispiel","filename":"beispiel","base64":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 2): lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":12345,"id":"beispiel","filename":"beispiel","base64":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 2): lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"__ausserhalb__","id":"beispiel","filename":"beispiel","base64":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 2).art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","documents"],["element"],["options",1],["shape","art"]])._zod.def.values as Record<string, unknown>)).toEqual(["pdf"]);
  });
  it("documents[] (Variante 2): lehnt ab ohne id", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","filename":"beispiel","base64":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 2): lehnt ab: id mit falschem Typ", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":12345,"filename":"beispiel","base64":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 2).id: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"","filename":"beispiel","base64":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 2).id: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"x","filename":"beispiel","base64":"beispiel"}]})).toEqual({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"x","filename":"beispiel","base64":"beispiel"}]});
  });
  it("documents[] (Variante 2): lehnt ab ohne filename", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","base64":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 2): lehnt ab: filename mit falschem Typ", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":12345,"base64":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 2).filename: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"","base64":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 2).filename: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"x","base64":"beispiel"}]})).toEqual({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"x","base64":"beispiel"}]});
  });
  it("documents[] (Variante 2): lehnt ab ohne base64", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"beispiel"}]}).success).toBe(false);
  });
  it("documents[] (Variante 2): lehnt ab: base64 mit falschem Typ", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"beispiel","base64":12345}]}).success).toBe(false);
  });
  it("documents[] (Variante 2).base64: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"beispiel","base64":""}]}).success).toBe(false);
  });
  it("documents[] (Variante 2).base64: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"beispiel","base64":"x"}]})).toEqual({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"beispiel","base64":"x"}]});
  });
  it("documents[] (Variante 2): lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"pdf","id":"beispiel","filename":"beispiel","base64":"beispiel","__zusatz__":1}]}).success).toBe(false);
  });
  it("documents: lehnt ab: Liste mit 0 Elementen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[]}).success).toBe(false);
  });
  it("documents: nimmt Liste mit 1 Elementen an (Untergrenze)", () => {
    expect(S.parse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel"}]})).toEqual({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel"}]});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"dokumenttyp":"datenblatt","documents":[{"art":"text","id":"beispiel","filename":"beispiel","text":"beispiel"}],"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
