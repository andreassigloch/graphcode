// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-kontextgrenze → src/kernel/config.ts#ContextLimitTokensSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ContextLimitTokensSchema as S } from '../../src/kernel/config.js';

const INHALT_HASH = 'acc7d9b41b66c61d101632a694a2896311f2b5afe95367654f01f06fae34a8ea';

describe('Vertrag SCHEMA-kontextgrenze', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(100000)).toEqual(100000);
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab: 99999 unter der Untergrenze 100000", () => {
    expect(S.safeParse(99999).success).toBe(false);
  });
  it("nimmt 100000 an (kleinster erlaubter Wert, Untergrenze 100000)", () => {
    expect(S.parse(100000)).toEqual(100000);
  });
  it("lehnt ab: 100000.5 ist keine ganze Zahl", () => {
    expect(S.safeParse(100000.5).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
