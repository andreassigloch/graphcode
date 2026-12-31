// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-dauer → src/projections/test-schlupf.ts#DauerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { DauerSchema as S } from '../../src/projections/test-schlupf.js';

const INHALT_HASH = 'be39cc79c612e16e3e2fdde7c7af96c84b415a8f711473043bf79d09f593dc14';

describe('Vertrag SCHEMA-dauer', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"auswahlMs":0,"vollMs":0})).toEqual({"auswahlMs":0,"vollMs":0});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne auswahlMs", () => {
    expect(S.safeParse({"vollMs":0}).success).toBe(false);
  });
  it("lehnt ab: auswahlMs mit falschem Typ", () => {
    expect(S.safeParse({"auswahlMs":"__falsch__","vollMs":0}).success).toBe(false);
  });
  it("auswahlMs: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"auswahlMs":-1,"vollMs":0}).success).toBe(false);
  });
  it("auswahlMs: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"auswahlMs":0,"vollMs":0})).toEqual({"auswahlMs":0,"vollMs":0});
  });
  it("auswahlMs: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"auswahlMs":0.5,"vollMs":0}).success).toBe(false);
  });
  it("lehnt ab ohne vollMs", () => {
    expect(S.safeParse({"auswahlMs":0}).success).toBe(false);
  });
  it("lehnt ab: vollMs mit falschem Typ", () => {
    expect(S.safeParse({"auswahlMs":0,"vollMs":"__falsch__"}).success).toBe(false);
  });
  it("vollMs: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"auswahlMs":0,"vollMs":-1}).success).toBe(false);
  });
  it("vollMs: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"auswahlMs":0,"vollMs":0})).toEqual({"auswahlMs":0,"vollMs":0});
  });
  it("vollMs: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"auswahlMs":0,"vollMs":0.5}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
