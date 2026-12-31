// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-vermerkter-viewer → src/surface/gve-sessions.ts#VermerkterViewerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { VermerkterViewerSchema as S } from '../../src/surface/gve-sessions.js';

const INHALT_HASH = 'de2b6b69a90b028e8961d1cbb40daac90fbe8fcf8c4528910573b81cc96403b1';

describe('Vertrag SCHEMA-vermerkter-viewer', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(1)).toEqual(1);
  });
  it("nimmt null an", () => {
    expect(S.parse(null)).toEqual(null);
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse(0).success).toBe(false);
  });
  it("nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse(1)).toEqual(1);
  });
  it("lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse(1.5).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
