// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-bericht-fehlt → src/kernel/measure/zug-bericht.ts#BerichtFehlt. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { BerichtFehlt as S } from '../../src/kernel/measure/zug-bericht.js';

const INHALT_HASH = 'cd92fbce7c733ca653efb7bb037d85843251baf74fc0b45c43e0eb74c8bb94b0';

describe('Vertrag SCHEMA-bericht-fehlt', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"berichtFehlt":"beispiel"})).toEqual({"berichtFehlt":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne berichtFehlt", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: berichtFehlt mit falschem Typ", () => {
    expect(S.safeParse({"berichtFehlt":12345}).success).toBe(false);
  });
  it("berichtFehlt: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"berichtFehlt":""})).toEqual({"berichtFehlt":""});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"berichtFehlt":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
