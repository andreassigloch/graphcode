// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-host-alter → src/surface/status.ts#HostAlterSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { HostAlterSchema as S } from '../../src/surface/status.js';

const INHALT_HASH = 'f6e608a492b35daa32185e31b1ef56759b8927f44356101954a564297c348737';

describe('Vertrag SCHEMA-host-alter', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse("beispiel")).toEqual("beispiel");
  });
  it("nimmt null an", () => {
    expect(S.parse(null)).toEqual(null);
  });
  it("lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse(12345).success).toBe(false);
  });
  it("lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse("").success).toBe(false);
  });
  it("nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse("x")).toEqual("x");
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
