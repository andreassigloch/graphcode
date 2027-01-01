// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-changeset-tests-anfrage → src/kernel/harness-handle-contract.ts#ChangesetTestsAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ChangesetTestsAnfrageSchema as S } from '../../src/kernel/harness-handle-contract.js';

const INHALT_HASH = 'afb4a7d5ea838b2d296ac648344918b077880dda4adc83e76d34140ac16961d9';

describe('Vertrag SCHEMA-changeset-tests-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"changeSet":["beispiel"],"depth":0})).toEqual({"changeSet":["beispiel"],"depth":0});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne changeSet", () => {
    expect(S.safeParse({"depth":0}).success).toBe(false);
  });
  it("lehnt ab: changeSet mit falschem Typ", () => {
    expect(S.safeParse({"changeSet":"__falsch__","depth":0}).success).toBe(false);
  });
  it("changeSet[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"changeSet":[12345],"depth":0}).success).toBe(false);
  });
  it("changeSet[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"changeSet":[""],"depth":0})).toEqual({"changeSet":[""],"depth":0});
  });
  it("changeSet: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"changeSet":[],"depth":0})).toEqual({"changeSet":[],"depth":0});
  });
  it("nimmt an ohne depth (optional)", () => {
    expect(S.parse({"changeSet":["beispiel"]})).toEqual({"changeSet":["beispiel"],"depth":4});
  });
  it("lehnt ab: depth mit falschem Typ", () => {
    expect(S.safeParse({"changeSet":["beispiel"],"depth":"__falsch__"}).success).toBe(false);
  });
  it("depth: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"changeSet":["beispiel"],"depth":-1}).success).toBe(false);
  });
  it("depth: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"changeSet":["beispiel"],"depth":0})).toEqual({"changeSet":["beispiel"],"depth":0});
  });
  it("depth: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"changeSet":["beispiel"],"depth":0.5}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
