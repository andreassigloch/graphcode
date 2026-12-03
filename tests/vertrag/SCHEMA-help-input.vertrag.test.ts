// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-help-input → src/projections/report-help.ts#GraphHelpInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphHelpInputSchema as S } from '../../src/projections/report-help.js';

const INHALT_HASH = 'e13a2147abd1a8a6f82b4611640eadcfcdc0c22aae084f51a600210e37a50e06';

describe('Vertrag SCHEMA-help-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"token":"beispiel"})).toEqual({"token":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne token", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: token mit falschem Typ", () => {
    expect(S.safeParse({"token":12345}).success).toBe(false);
  });
  it("token: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"token":""})).toEqual({"token":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
