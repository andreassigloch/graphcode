// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-fremdaufruf-tiefe → src/surface/tool-context.ts#FremdaufrufTiefeSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { FremdaufrufTiefeSchema as S } from '../../src/surface/tool-context.js';

const INHALT_HASH = '1989c66f1d82c8ae4b213d2ea188b53409c578dd8931b8ee489de4a146ae1c2f';

describe('Vertrag SCHEMA-fremdaufruf-tiefe', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse(0)).toEqual(0);
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse(-1).success).toBe(false);
  });
  it("nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse(0)).toEqual(0);
  });
  it("lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse(0.5).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
