// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-reseed-input → src/surface/write.ts#GraphReseedInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphReseedInputSchema as S } from '../../src/surface/write.js';

const INHALT_HASH = '3b20618ff1e89cc91c02217eb4b0ee03d6e64b53098c135e12bfe4a970eab991';

describe('Vertrag SCHEMA-reseed-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"path":"beispiel"})).toEqual({"path":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne path (optional)", () => {
    expect(S.parse({})).toEqual({});
  });
  it("lehnt ab: path mit falschem Typ", () => {
    expect(S.safeParse({"path":12345}).success).toBe(false);
  });
  it("path: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"path":""})).toEqual({"path":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
