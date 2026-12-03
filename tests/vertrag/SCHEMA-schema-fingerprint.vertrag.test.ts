// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-schema-fingerprint → src/kernel/schema-fingerprint-contract.ts#SchemaFingerprintSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { SchemaFingerprintSchema as S } from '../../src/kernel/schema-fingerprint-contract.js';

const INHALT_HASH = 'ac83f33eedf041fe29ca4e29cbfa650bc516dc9ed7d9b307f26816dccd71f2b1';

describe('Vertrag SCHEMA-schema-fingerprint', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("0000000000000000")).toEqual("0000000000000000");
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse(12345).success).toBe(false);
  });
  it("lehnt ab: Text verletzt die Regel /^[0-9a-f]{16}$/", () => {
    expect(S.safeParse("!").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
