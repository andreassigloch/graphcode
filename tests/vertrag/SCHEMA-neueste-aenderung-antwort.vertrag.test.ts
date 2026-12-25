// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-neueste-aenderung-antwort → src/kernel/build-stamp.ts#NeuesteAenderungAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { NeuesteAenderungAntwortSchema as S } from '../../src/kernel/build-stamp.js';

const INHALT_HASH = '89c06f9e60ed6fc0b95be770190f74d270c5c1f2a2a8dfef018f7f59638060df';

describe('Vertrag SCHEMA-neueste-aenderung-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(0)).toEqual(0);
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab: -0.001 unter der Untergrenze 0", () => {
    expect(S.safeParse(-0.001).success).toBe(false);
  });
  it("nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse(0)).toEqual(0);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
