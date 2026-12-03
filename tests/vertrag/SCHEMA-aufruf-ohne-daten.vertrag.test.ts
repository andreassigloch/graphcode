// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-aufruf-ohne-daten → src/surface/aufruf-ohne-daten-contract.ts#AufrufOhneDatenSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { AufrufOhneDatenSchema as S } from '../../src/surface/aufruf-ohne-daten-contract.js';

const INHALT_HASH = '042593f8c06f3af13910448e80b07865b66db137c16a125291699564732eac88';

describe('Vertrag SCHEMA-aufruf-ohne-daten', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(undefined)).toEqual(undefined);
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
