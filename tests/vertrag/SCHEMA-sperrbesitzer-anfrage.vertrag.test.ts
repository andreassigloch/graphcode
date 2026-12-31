// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-sperrbesitzer-anfrage → src/kernel/store-lock.ts#SperrbesitzerAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SperrbesitzerAnfrageSchema as S } from '../../src/kernel/store-lock.js';

const INHALT_HASH = 'c6ecdcaed424f77e9abb3cc72374ff7a269c0d9383dcf0f00cb6132d87e908a5';

describe('Vertrag SCHEMA-sperrbesitzer-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("beispiel")).toEqual("beispiel");
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse(12345).success).toBe(false);
  });
  it("lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse("").success).toBe(false);
  });
  it("nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse("x")).toEqual("x");
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
