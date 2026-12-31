// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-schnitt-anfrage → src/kernel/measure/working-set.ts#SchnittAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SchnittAnfrageSchema as S } from '../../src/kernel/measure/working-set.js';

const INHALT_HASH = '1ca45d963f52f3ceaf2a66fc15658de13e674381919924d8474286f0bd551b64';

describe('Vertrag SCHEMA-schnitt-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"elemente":["beispiel"],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}})).toEqual({"elemente":["beispiel"],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne elemente", () => {
    expect(S.safeParse({"arbeitsmenge":{"uids":["beispiel"],"zuege":0}}).success).toBe(false);
  });
  it("lehnt ab: elemente mit falschem Typ", () => {
    expect(S.safeParse({"elemente":"__falsch__","arbeitsmenge":{"uids":["beispiel"],"zuege":0}}).success).toBe(false);
  });
  it("elemente[]: nimmt null an", () => {
    expect(S.parse({"elemente":[null],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}})).toEqual({"elemente":[null],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}});
  });
  it("elemente[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"elemente":[12345],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}}).success).toBe(false);
  });
  it("elemente[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"elemente":[""],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}})).toEqual({"elemente":[""],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}});
  });
  it("elemente: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"elemente":[],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}})).toEqual({"elemente":[],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}});
  });
  it("lehnt ab ohne arbeitsmenge", () => {
    expect(S.safeParse({"elemente":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: arbeitsmenge mit falschem Typ", () => {
    expect(S.safeParse({"elemente":["beispiel"],"arbeitsmenge":"__falsch__"}).success).toBe(false);
  });
  it("arbeitsmenge: lehnt ab ohne uids", () => {
    expect(S.safeParse({"elemente":["beispiel"],"arbeitsmenge":{"zuege":0}}).success).toBe(false);
  });
  it("arbeitsmenge: lehnt ab: uids mit falschem Typ", () => {
    expect(S.safeParse({"elemente":["beispiel"],"arbeitsmenge":{"uids":"__falsch__","zuege":0}}).success).toBe(false);
  });
  it("arbeitsmenge.uids[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"elemente":["beispiel"],"arbeitsmenge":{"uids":[12345],"zuege":0}}).success).toBe(false);
  });
  it("arbeitsmenge.uids[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"elemente":["beispiel"],"arbeitsmenge":{"uids":[""],"zuege":0}}).success).toBe(false);
  });
  it("arbeitsmenge.uids[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"elemente":["beispiel"],"arbeitsmenge":{"uids":["x"],"zuege":0}})).toEqual({"elemente":["beispiel"],"arbeitsmenge":{"uids":["x"],"zuege":0}});
  });
  it("arbeitsmenge.uids: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"elemente":["beispiel"],"arbeitsmenge":{"uids":[],"zuege":0}})).toEqual({"elemente":["beispiel"],"arbeitsmenge":{"uids":[],"zuege":0}});
  });
  it("arbeitsmenge: lehnt ab ohne zuege", () => {
    expect(S.safeParse({"elemente":["beispiel"],"arbeitsmenge":{"uids":["beispiel"]}}).success).toBe(false);
  });
  it("arbeitsmenge: lehnt ab: zuege mit falschem Typ", () => {
    expect(S.safeParse({"elemente":["beispiel"],"arbeitsmenge":{"uids":["beispiel"],"zuege":"__falsch__"}}).success).toBe(false);
  });
  it("arbeitsmenge.zuege: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"elemente":["beispiel"],"arbeitsmenge":{"uids":["beispiel"],"zuege":-1}}).success).toBe(false);
  });
  it("arbeitsmenge.zuege: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"elemente":["beispiel"],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}})).toEqual({"elemente":["beispiel"],"arbeitsmenge":{"uids":["beispiel"],"zuege":0}});
  });
  it("arbeitsmenge.zuege: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"elemente":["beispiel"],"arbeitsmenge":{"uids":["beispiel"],"zuege":0.5}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
