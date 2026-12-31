// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-testergebnis-anfrage → src/projections/verification-report.ts#TestErgebnisAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { TestErgebnisAnfrageSchema as S } from '../../src/projections/verification-report.js';

const INHALT_HASH = '242f68b82040f748dc2aa61d288a065335c51a28dbb5eca39e8110d2c4ab0f78';

describe('Vertrag SCHEMA-testergebnis-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"beispiel":"beliebig"})).toEqual({"beispiel":"beliebig"});
  });
  it("lehnt einen Wert ab, der kein Record ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt einen leeren Record an", () => {
    expect(S.parse({})).toEqual({});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
