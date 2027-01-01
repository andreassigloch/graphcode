// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-boot-stempel → src/kernel/build-stamp.ts#BootStempelSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { BootStempelSchema as S } from '../../src/kernel/build-stamp.js';

const INHALT_HASH = 'e776a47c0e275b94adaf80f2dc194b1827fff9d11809c858d67f077578f916aa';

describe('Vertrag SCHEMA-boot-stempel', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"})).toEqual({"codeRoot":"beispiel","codeMtimeMs":1,"contracts":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne codeRoot", () => {
    expect(S.safeParse({"codeMtimeMs":1,"contracts":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: codeRoot mit falschem Typ", () => {
    expect(S.safeParse({"codeRoot":12345,"codeMtimeMs":1,"contracts":"beispiel"}).success).toBe(false);
  });
  it("codeRoot: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"codeRoot":"","codeMtimeMs":1,"contracts":"beispiel"}).success).toBe(false);
  });
  it("codeRoot: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"codeRoot":"x","codeMtimeMs":1,"contracts":"beispiel"})).toEqual({"codeRoot":"x","codeMtimeMs":1,"contracts":"beispiel"});
  });
  it("lehnt ab ohne codeMtimeMs", () => {
    expect(S.safeParse({"codeRoot":"beispiel","contracts":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: codeMtimeMs mit falschem Typ", () => {
    expect(S.safeParse({"codeRoot":"beispiel","codeMtimeMs":"__falsch__","contracts":"beispiel"}).success).toBe(false);
  });
  it("nimmt an ohne contracts (optional)", () => {
    expect(S.parse({"codeRoot":"beispiel","codeMtimeMs":1})).toEqual({"codeRoot":"beispiel","codeMtimeMs":1});
  });
  it("lehnt ab: contracts mit falschem Typ", () => {
    expect(S.safeParse({"codeRoot":"beispiel","codeMtimeMs":1,"contracts":12345}).success).toBe(false);
  });
  it("contracts: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"codeRoot":"beispiel","codeMtimeMs":1,"contracts":""})).toEqual({"codeRoot":"beispiel","codeMtimeMs":1,"contracts":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
