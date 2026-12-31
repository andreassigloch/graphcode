// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-aufrufbereich → src/kernel/call-edges.ts#AufrufbereichSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { AufrufbereichSchema as S } from '../../src/kernel/call-edges.js';

const INHALT_HASH = 'ec7d55744b76746776cd3182107bdf0b8adbeb623865777a2eed16552e62e898';

describe('Vertrag SCHEMA-aufrufbereich', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(["beispiel"])).toEqual(["beispiel"]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse([12345]).success).toBe(false);
  });
  it("[]: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse([""]).success).toBe(false);
  });
  it("[]: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse(["x"])).toEqual(["x"]);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
