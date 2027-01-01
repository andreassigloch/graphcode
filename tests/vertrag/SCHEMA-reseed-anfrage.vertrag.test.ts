// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-reseed-anfrage → src/kernel/harness-handle-contract.ts#ReseedAnfrageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ReseedAnfrageSchema as S } from '../../src/kernel/harness-handle-contract.js';

const INHALT_HASH = '6984771fc363e60dded31916c4e435e50a96cf3017abcdd208a74f1e108c4861';

describe('Vertrag SCHEMA-reseed-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"relPath":"beispiel"})).toEqual({"relPath":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("nimmt an ohne relPath (optional)", () => {
    expect(S.parse({})).toEqual({});
  });
  it("lehnt ab: relPath mit falschem Typ", () => {
    expect(S.safeParse({"relPath":12345}).success).toBe(false);
  });
  it("relPath: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"relPath":""})).toEqual({"relPath":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
