// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-prozess-anfrage → src/surface/tool-context.ts#ProzessAbfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ProzessAbfrageSchema as S } from '../../src/surface/tool-context.js';

const INHALT_HASH = '71d5acbbe3eb21aeaf6c0de413ab968e45f024912dcecd5ed811ab331c44ba8b';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-prozess-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"pid":1,"feld":"comm"})).toEqual({"pid":1,"feld":"comm"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne pid", () => {
    expect(S.safeParse({"feld":"comm"}).success).toBe(false);
  });
  it("lehnt ab: pid mit falschem Typ", () => {
    expect(S.safeParse({"pid":"__falsch__","feld":"comm"}).success).toBe(false);
  });
  it("pid: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"pid":0,"feld":"comm"}).success).toBe(false);
  });
  it("pid: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"pid":1,"feld":"comm"})).toEqual({"pid":1,"feld":"comm"});
  });
  it("pid: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"pid":1.5,"feld":"comm"}).success).toBe(false);
  });
  it("lehnt ab ohne feld", () => {
    expect(S.safeParse({"pid":1}).success).toBe(false);
  });
  it("lehnt ab: feld mit falschem Typ", () => {
    expect(S.safeParse({"pid":1,"feld":12345}).success).toBe(false);
  });
  it("lehnt ab: feld außerhalb des Enums", () => {
    expect(S.safeParse({"pid":1,"feld":"__ausserhalb__"}).success).toBe(false);
  });
  it("feld: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","feld"]])._zod.def.entries as Record<string, unknown>)).toEqual(["comm","ppid"]);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"pid":1,"feld":"comm","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
