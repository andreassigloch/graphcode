// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-vorgaben-ergebnis → src/projections/vorgaben.ts#VorgabenErgebnisSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { VorgabenErgebnisSchema as S } from '../../src/projections/vorgaben.js';

const INHALT_HASH = '9b83d00607a8d9fff5cec25baa22cde05062184a46462b977c1b292f9ca5ec45';

describe('Vertrag SCHEMA-vorgaben-ergebnis', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]})).toEqual({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne aenderungen", () => {
    expect(S.safeParse({"befunde":[{"stelle":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: aenderungen mit falschem Typ", () => {
    expect(S.safeParse({"aenderungen":"__falsch__","befunde":[{"stelle":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("aenderungen[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"aenderungen":["__falsch__"],"befunde":[{"stelle":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("aenderungen[]: lehnt ab ohne stelle", () => {
    expect(S.safeParse({"aenderungen":[{"text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("aenderungen[]: lehnt ab: stelle mit falschem Typ", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":12345,"text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("aenderungen[].stelle: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"aenderungen":[{"stelle":"","text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]})).toEqual({"aenderungen":[{"stelle":"","text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]});
  });
  it("aenderungen[]: lehnt ab ohne text", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel"}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("aenderungen[]: lehnt ab: text mit falschem Typ", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":12345}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("aenderungen[].text: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"aenderungen":[{"stelle":"beispiel","text":""}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]})).toEqual({"aenderungen":[{"stelle":"beispiel","text":""}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]});
  });
  it("aenderungen[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":"beispiel","__zusatz__":1}],"befunde":[{"stelle":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("aenderungen: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"aenderungen":[],"befunde":[{"stelle":"beispiel","text":"beispiel"}]})).toEqual({"aenderungen":[],"befunde":[{"stelle":"beispiel","text":"beispiel"}]});
  });
  it("lehnt ab ohne befunde", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: befunde mit falschem Typ", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":"__falsch__"}).success).toBe(false);
  });
  it("befunde[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":["__falsch__"]}).success).toBe(false);
  });
  it("befunde[]: lehnt ab ohne stelle", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"text":"beispiel"}]}).success).toBe(false);
  });
  it("befunde[]: lehnt ab: stelle mit falschem Typ", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":12345,"text":"beispiel"}]}).success).toBe(false);
  });
  it("befunde[].stelle: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":"","text":"beispiel"}]})).toEqual({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":"","text":"beispiel"}]});
  });
  it("befunde[]: lehnt ab ohne text", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":"beispiel"}]}).success).toBe(false);
  });
  it("befunde[]: lehnt ab: text mit falschem Typ", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":12345}]}).success).toBe(false);
  });
  it("befunde[].text: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":""}]})).toEqual({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":""}]});
  });
  it("befunde[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":"beispiel","__zusatz__":1}]}).success).toBe(false);
  });
  it("befunde: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[]})).toEqual({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[]});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"aenderungen":[{"stelle":"beispiel","text":"beispiel"}],"befunde":[{"stelle":"beispiel","text":"beispiel"}],"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
