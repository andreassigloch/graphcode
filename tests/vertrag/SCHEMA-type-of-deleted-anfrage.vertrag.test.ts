// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-type-of-deleted-anfrage → src/surface/emit.ts#TypeOfDeletedAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { TypeOfDeletedAnfrageSchema as S } from '../../src/surface/emit.js';

const INHALT_HASH = '3099d6b9a003a3ee9e4f6cd9ba834484462ef509daa9fba33faa8560a9bd4519';

describe('Vertrag SCHEMA-type-of-deleted-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"deletedTypes":{"beispiel":"beispiel"},"uid":"beispiel"})).toEqual({"deletedTypes":{"beispiel":"beispiel"},"uid":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne deletedTypes", () => {
    expect(S.safeParse({"uid":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: deletedTypes mit falschem Typ", () => {
    expect(S.safeParse({"deletedTypes":"__falsch__","uid":"beispiel"}).success).toBe(false);
  });
  it("deletedTypes: nimmt einen leeren Record an", () => {
    expect(S.parse({"deletedTypes":{},"uid":"beispiel"})).toEqual({"deletedTypes":{},"uid":"beispiel"});
  });
  it("deletedTypes{}: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"deletedTypes":{"beispiel":12345},"uid":"beispiel"}).success).toBe(false);
  });
  it("deletedTypes{}: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"deletedTypes":{"beispiel":""},"uid":"beispiel"})).toEqual({"deletedTypes":{"beispiel":""},"uid":"beispiel"});
  });
  it("lehnt ab ohne uid", () => {
    expect(S.safeParse({"deletedTypes":{"beispiel":"beispiel"}}).success).toBe(false);
  });
  it("lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"deletedTypes":{"beispiel":"beispiel"},"uid":12345}).success).toBe(false);
  });
  it("uid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"deletedTypes":{"beispiel":"beispiel"},"uid":""})).toEqual({"deletedTypes":{"beispiel":"beispiel"},"uid":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
