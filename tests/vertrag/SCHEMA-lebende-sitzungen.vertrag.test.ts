// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-lebende-sitzungen → src/surface/gve-sessions.ts#LebendeSitzungenSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { LebendeSitzungenSchema as S } from '../../src/surface/gve-sessions.js';

const INHALT_HASH = 'b25f962ff1b55c4c3ba723e80f02b6b84f401e9961813822be5fab7c2d2fc0ea';

describe('Vertrag SCHEMA-lebende-sitzungen', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([1])).toEqual([1]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse([0]).success).toBe(false);
  });
  it("[]: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse([1])).toEqual([1]);
  });
  it("[]: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse([1.5]).success).toBe(false);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
