// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-branch-log → src/kernel/merge.ts#BranchLogSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { BranchLogSchema as S } from '../../src/kernel/merge.js';

const INHALT_HASH = 'f98ab0e0f25f8510d14c97f217ea7319bbe8e5f62431c0ae7ea6c46037dcabbd';

describe('Vertrag SCHEMA-branch-log', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"log":"beispiel","sinceVersion":0})).toEqual({"log":"beispiel","sinceVersion":0});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne log", () => {
    expect(S.safeParse({"sinceVersion":0}).success).toBe(false);
  });
  it("lehnt ab: log mit falschem Typ", () => {
    expect(S.safeParse({"log":12345,"sinceVersion":0}).success).toBe(false);
  });
  it("log: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"log":"","sinceVersion":0}).success).toBe(false);
  });
  it("log: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"log":"x","sinceVersion":0})).toEqual({"log":"x","sinceVersion":0});
  });
  it("lehnt ab ohne sinceVersion", () => {
    expect(S.safeParse({"log":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: sinceVersion mit falschem Typ", () => {
    expect(S.safeParse({"log":"beispiel","sinceVersion":"__falsch__"}).success).toBe(false);
  });
  it("sinceVersion: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"log":"beispiel","sinceVersion":-1}).success).toBe(false);
  });
  it("sinceVersion: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"log":"beispiel","sinceVersion":0})).toEqual({"log":"beispiel","sinceVersion":0});
  });
  it("sinceVersion: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"log":"beispiel","sinceVersion":0.5}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"log":"beispiel","sinceVersion":0,"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
