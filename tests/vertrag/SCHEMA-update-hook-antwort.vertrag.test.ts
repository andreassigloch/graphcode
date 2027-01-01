// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-update-hook-antwort → src/surface/emit.ts#UpdateHookAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { UpdateHookAntwortSchema as S } from '../../src/surface/emit.js';

const INHALT_HASH = '042593f8c06f3af13910448e80b07865b66db137c16a125291699564732eac88';

const fn = (): number => 1;

describe('Vertrag SCHEMA-update-hook-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(fn)).toEqual(expect.any(Function));
  });
  it("lehnt einen Wert ab, der keine Funktion ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
