// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-paketstand → src/kernel/package-version.ts#PaketStandSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { PaketStandSchema as S } from '../../src/kernel/package-version.js';

const INHALT_HASH = '595b5e6afd8520eecf3060034b50428b1eeb3de75d67ad242eeb12dd0c67b541';

describe('Vertrag SCHEMA-paketstand', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"wurzel":"beispiel","version":"beispiel"})).toEqual({"wurzel":"beispiel","version":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne wurzel", () => {
    expect(S.safeParse({"version":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: wurzel mit falschem Typ", () => {
    expect(S.safeParse({"wurzel":12345,"version":"beispiel"}).success).toBe(false);
  });
  it("wurzel: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"wurzel":"","version":"beispiel"}).success).toBe(false);
  });
  it("wurzel: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"wurzel":"x","version":"beispiel"})).toEqual({"wurzel":"x","version":"beispiel"});
  });
  it("lehnt ab ohne version", () => {
    expect(S.safeParse({"wurzel":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: version mit falschem Typ", () => {
    expect(S.safeParse({"wurzel":"beispiel","version":12345}).success).toBe(false);
  });
  it("version: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"wurzel":"beispiel","version":""}).success).toBe(false);
  });
  it("version: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"wurzel":"beispiel","version":"x"})).toEqual({"wurzel":"beispiel","version":"x"});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
