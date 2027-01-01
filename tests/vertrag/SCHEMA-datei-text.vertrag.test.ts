// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-datei-text → src/kernel/datei.ts#DateiTextSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { DateiTextSchema as S } from '../../src/kernel/datei.js';

const INHALT_HASH = '40cae613b0175f858deb465a7b6e6da866275fafa04a0e1c58c4269c515bfc19';

describe('Vertrag SCHEMA-datei-text', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("beispiel")).toEqual("beispiel");
  });
  it("nimmt null an", () => {
    expect(S.parse(null)).toEqual(null);
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse(12345).success).toBe(false);
  });
  it("nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse("")).toEqual("");
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
