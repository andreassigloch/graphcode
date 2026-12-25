// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-auto-export-handle → src/projections/auto-export.ts#AutoExportHandleSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { AutoExportHandleSchema as S } from '../../src/projections/auto-export.js';

const INHALT_HASH = '03ab2309f55beec96eeb70c95df39b5e7581e1d76797673fcf6c9c72dc4d46ab';

describe('Vertrag SCHEMA-auto-export-handle', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"hookId":"beispiel"})).toEqual({"hookId":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne hookId", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: hookId mit falschem Typ", () => {
    expect(S.safeParse({"hookId":12345}).success).toBe(false);
  });
  it("hookId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"hookId":""})).toEqual({"hookId":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
