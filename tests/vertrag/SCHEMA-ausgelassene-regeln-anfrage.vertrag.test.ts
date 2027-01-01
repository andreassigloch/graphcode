// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-ausgelassene-regeln-anfrage → src/kernel/evaluation.ts#AusgelasseneRegelnAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { AusgelasseneRegelnAnfrageSchema as S } from '../../src/kernel/evaluation.js';

const INHALT_HASH = '1e0c35766256c47f9603bc3c2f6e709175328aa3a9f7c54b5aec62d0d228af40';

describe('Vertrag SCHEMA-ausgelassene-regeln-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"skipped":["beispiel"]})).toEqual({"skipped":["beispiel"]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne skipped", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: skipped mit falschem Typ", () => {
    expect(S.safeParse({"skipped":"__falsch__"}).success).toBe(false);
  });
  it("skipped[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"skipped":[12345]}).success).toBe(false);
  });
  it("skipped[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"skipped":[""]})).toEqual({"skipped":[""]});
  });
  it("skipped: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"skipped":[]})).toEqual({"skipped":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
