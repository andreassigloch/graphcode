// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-write-slot-antwort → src/surface/tool-context-contract.ts#WriteSlotAntwortSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { WriteSlotAntwortSchema as S } from '../../src/surface/tool-context-contract.js';

const INHALT_HASH = '042593f8c06f3af13910448e80b07865b66db137c16a125291699564732eac88';

describe('Vertrag SCHEMA-write-slot-antwort', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("beliebig")).toEqual("beliebig");
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
