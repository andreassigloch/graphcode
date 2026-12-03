// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-authoring-guide-input → src/projections/report-help.ts#GraphAuthoringGuideInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphAuthoringGuideInputSchema as S } from '../../src/projections/report-help.js';

const INHALT_HASH = '68fb0d8d0f4eb7bd575ffc9636fd926190ae340fc944c2abdbdb86722d40e418';

describe('Vertrag SCHEMA-authoring-guide-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"type":"beispiel"})).toEqual({"type":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne type", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: type mit falschem Typ", () => {
    expect(S.safeParse({"type":12345}).success).toBe(false);
  });
  it("type: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"type":""})).toEqual({"type":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
