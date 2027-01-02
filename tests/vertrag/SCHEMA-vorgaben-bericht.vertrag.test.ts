// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-vorgaben-bericht → src/surface/vorgaben-verb.ts#VorgabenBerichtSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { VorgabenBerichtSchema as S } from '../../src/surface/vorgaben-verb.js';

const INHALT_HASH = '2cc2b7b3547acf0af913f47782948cc9f3a20aee204a4aab4e44801b28709980';

describe('Vertrag SCHEMA-vorgaben-bericht', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"beispiel","commit":"beispiel"}]})).toEqual({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"beispiel","commit":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne nichtVerglichen (optional)", () => {
    expect(S.parse({"befunde":[{"stelle":"beispiel","text":"beispiel","commit":"beispiel"}]})).toEqual({"befunde":[{"stelle":"beispiel","text":"beispiel","commit":"beispiel"}]});
  });
  it("lehnt ab: nichtVerglichen mit falschem Typ", () => {
    expect(S.safeParse({"nichtVerglichen":12345,"befunde":[{"stelle":"beispiel","text":"beispiel","commit":"beispiel"}]}).success).toBe(false);
  });
  it("nichtVerglichen: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nichtVerglichen":"","befunde":[{"stelle":"beispiel","text":"beispiel","commit":"beispiel"}]})).toEqual({"nichtVerglichen":"","befunde":[{"stelle":"beispiel","text":"beispiel","commit":"beispiel"}]});
  });
  it("lehnt ab ohne befunde", () => {
    expect(S.safeParse({"nichtVerglichen":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: befunde mit falschem Typ", () => {
    expect(S.safeParse({"nichtVerglichen":"beispiel","befunde":"__falsch__"}).success).toBe(false);
  });
  it("befunde[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"nichtVerglichen":"beispiel","befunde":["__falsch__"]}).success).toBe(false);
  });
  it("befunde[]: lehnt ab ohne stelle", () => {
    expect(S.safeParse({"nichtVerglichen":"beispiel","befunde":[{"text":"beispiel","commit":"beispiel"}]}).success).toBe(false);
  });
  it("befunde[]: lehnt ab: stelle mit falschem Typ", () => {
    expect(S.safeParse({"nichtVerglichen":"beispiel","befunde":[{"stelle":12345,"text":"beispiel","commit":"beispiel"}]}).success).toBe(false);
  });
  it("befunde[].stelle: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nichtVerglichen":"beispiel","befunde":[{"stelle":"","text":"beispiel","commit":"beispiel"}]})).toEqual({"nichtVerglichen":"beispiel","befunde":[{"stelle":"","text":"beispiel","commit":"beispiel"}]});
  });
  it("befunde[]: lehnt ab ohne text", () => {
    expect(S.safeParse({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","commit":"beispiel"}]}).success).toBe(false);
  });
  it("befunde[]: lehnt ab: text mit falschem Typ", () => {
    expect(S.safeParse({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":12345,"commit":"beispiel"}]}).success).toBe(false);
  });
  it("befunde[].text: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"","commit":"beispiel"}]})).toEqual({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"","commit":"beispiel"}]});
  });
  it("befunde[]: nimmt an ohne commit (optional)", () => {
    expect(S.parse({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"beispiel"}]})).toEqual({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"beispiel"}]});
  });
  it("befunde[]: lehnt ab: commit mit falschem Typ", () => {
    expect(S.safeParse({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"beispiel","commit":12345}]}).success).toBe(false);
  });
  it("befunde[].commit: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"beispiel","commit":""}]})).toEqual({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"beispiel","commit":""}]});
  });
  it("befunde[]: lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"beispiel","commit":"beispiel","__zusatz__":1}]}).success).toBe(false);
  });
  it("befunde: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"nichtVerglichen":"beispiel","befunde":[]})).toEqual({"nichtVerglichen":"beispiel","befunde":[]});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"nichtVerglichen":"beispiel","befunde":[{"stelle":"beispiel","text":"beispiel","commit":"beispiel"}],"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
