// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-suggest-input → src/loop/suggest.ts#GraphSuggestInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphSuggestInputSchema as S } from '../../src/loop/suggest.js';

const INHALT_HASH = 'bc368c6d40b8ae9db7388d61849ff67cc3c14470b3e68e6d9d1527e56f417d71';

describe('Vertrag SCHEMA-suggest-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"k":1})).toEqual({"k":1});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne k (optional)", () => {
    expect(S.parse({})).toEqual({"k":5});
  });
  it("lehnt ab: k mit falschem Typ", () => {
    expect(S.safeParse({"k":"__falsch__"}).success).toBe(false);
  });
  it("k: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"k":0}).success).toBe(false);
  });
  it("k: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"k":1})).toEqual({"k":1});
  });
  it("k: lehnt ab: 21 über der Obergrenze 20", () => {
    expect(S.safeParse({"k":21}).success).toBe(false);
  });
  it("k: nimmt 20 an (größter erlaubter Wert, Obergrenze 20)", () => {
    expect(S.parse({"k":20})).toEqual({"k":20});
  });
  it("k: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"k":1.5}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
