// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-import-doc-limits → src/kernel/config.ts#ImportDocLimitsSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ImportDocLimitsSchema as S } from '../../src/kernel/config.js';

const INHALT_HASH = '3d1c78f8e000f8f5e8becb4c571a264082320a1588aa21aa8aa9df4b45f3fb9c';

describe('Vertrag SCHEMA-import-doc-limits', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"maxTextChars":1,"maxPdfBytes":1})).toEqual({"maxTextChars":1,"maxPdfBytes":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne maxTextChars", () => {
    expect(S.safeParse({"maxPdfBytes":1}).success).toBe(false);
  });
  it("lehnt ab: maxTextChars mit falschem Typ", () => {
    expect(S.safeParse({"maxTextChars":"__falsch__","maxPdfBytes":1}).success).toBe(false);
  });
  it("maxTextChars: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"maxTextChars":0,"maxPdfBytes":1}).success).toBe(false);
  });
  it("maxTextChars: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"maxTextChars":1,"maxPdfBytes":1})).toEqual({"maxTextChars":1,"maxPdfBytes":1});
  });
  it("maxTextChars: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"maxTextChars":1.5,"maxPdfBytes":1}).success).toBe(false);
  });
  it("lehnt ab ohne maxPdfBytes", () => {
    expect(S.safeParse({"maxTextChars":1}).success).toBe(false);
  });
  it("lehnt ab: maxPdfBytes mit falschem Typ", () => {
    expect(S.safeParse({"maxTextChars":1,"maxPdfBytes":"__falsch__"}).success).toBe(false);
  });
  it("maxPdfBytes: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"maxTextChars":1,"maxPdfBytes":0}).success).toBe(false);
  });
  it("maxPdfBytes: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"maxTextChars":1,"maxPdfBytes":1})).toEqual({"maxTextChars":1,"maxPdfBytes":1});
  });
  it("maxPdfBytes: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"maxTextChars":1,"maxPdfBytes":1.5}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"maxTextChars":1,"maxPdfBytes":1,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
