// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-eigner-start → src/surface/tool-context.ts#EignerProzessStartSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { EignerProzessStartSchema as S } from '../../src/surface/tool-context.js';

const INHALT_HASH = '4c0a5b163375f195c800f4f1047d5ac205473116d84460e3c109dade79221864';

describe('Vertrag SCHEMA-eigner-start', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(1)).toEqual(1);
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse(1.5).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
