// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-test-report-input → src/projections/testreport.ts#GraphTestReportInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphTestReportInputSchema as S } from '../../src/projections/testreport.js';

const INHALT_HASH = '72d9807a18d37ea8e3a468ab49aa71b4391215de426b163246daaa65d2433e44';

describe('Vertrag SCHEMA-test-report-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({})).toEqual({});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an: unbekanntes Zusatzfeld (offenes Objekt)", () => {
    expect(S.parse({"__zusatz__":1})).toEqual({"__zusatz__":1});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
