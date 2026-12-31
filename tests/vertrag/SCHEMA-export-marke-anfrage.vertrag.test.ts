// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-export-marke-anfrage → src/kernel/export-marker.ts#ExportMarkeAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ExportMarkeAnfrageSchema as S } from '../../src/kernel/export-marker.js';

const INHALT_HASH = '45eb82d6fff40e47ac14c828051f791eed1bd54cde237e5773270bda51dfd8b6';

describe('Vertrag SCHEMA-export-marke-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"repoRoot":"beispiel"})).toEqual({"repoRoot":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne repoRoot", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: repoRoot mit falschem Typ", () => {
    expect(S.safeParse({"repoRoot":12345}).success).toBe(false);
  });
  it("repoRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"repoRoot":""}).success).toBe(false);
  });
  it("repoRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"repoRoot":"x"})).toEqual({"repoRoot":"x"});
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"repoRoot":"beispiel","__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
