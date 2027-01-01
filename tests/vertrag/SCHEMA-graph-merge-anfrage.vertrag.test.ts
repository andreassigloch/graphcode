// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-graph-merge-anfrage → src/surface/write.ts#GraphMergeInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphMergeInputSchema as S } from '../../src/surface/write.js';

const INHALT_HASH = '8984e1d4050de35339e38482f5f5804f0051dfa7b87fb0ad0b1c24ee8eac26d5';

describe('Vertrag SCHEMA-graph-merge-anfrage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"log":"beispiel","sinceVersion":0,"dryRun":true,"consumerId":"beispiel"})).toEqual({"log":"beispiel","sinceVersion":0,"dryRun":true,"consumerId":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne log", () => {
    expect(S.safeParse({"sinceVersion":0,"dryRun":true,"consumerId":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: log mit falschem Typ", () => {
    expect(S.safeParse({"log":12345,"sinceVersion":0,"dryRun":true,"consumerId":"beispiel"}).success).toBe(false);
  });
  it("log: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"log":"","sinceVersion":0,"dryRun":true,"consumerId":"beispiel"})).toEqual({"log":"","sinceVersion":0,"dryRun":true,"consumerId":"beispiel"});
  });
  it("lehnt ab ohne sinceVersion", () => {
    expect(S.safeParse({"log":"beispiel","dryRun":true,"consumerId":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: sinceVersion mit falschem Typ", () => {
    expect(S.safeParse({"log":"beispiel","sinceVersion":"__falsch__","dryRun":true,"consumerId":"beispiel"}).success).toBe(false);
  });
  it("sinceVersion: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"log":"beispiel","sinceVersion":-1,"dryRun":true,"consumerId":"beispiel"}).success).toBe(false);
  });
  it("sinceVersion: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"log":"beispiel","sinceVersion":0,"dryRun":true,"consumerId":"beispiel"})).toEqual({"log":"beispiel","sinceVersion":0,"dryRun":true,"consumerId":"beispiel"});
  });
  it("sinceVersion: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"log":"beispiel","sinceVersion":0.5,"dryRun":true,"consumerId":"beispiel"}).success).toBe(false);
  });
  it("nimmt an ohne dryRun (optional)", () => {
    expect(S.parse({"log":"beispiel","sinceVersion":0,"consumerId":"beispiel"})).toEqual({"log":"beispiel","sinceVersion":0,"dryRun":false,"consumerId":"beispiel"});
  });
  it("lehnt ab: dryRun mit falschem Typ", () => {
    expect(S.safeParse({"log":"beispiel","sinceVersion":0,"dryRun":"__falsch__","consumerId":"beispiel"}).success).toBe(false);
  });
  it("nimmt an ohne consumerId (optional)", () => {
    expect(S.parse({"log":"beispiel","sinceVersion":0,"dryRun":true})).toEqual({"log":"beispiel","sinceVersion":0,"dryRun":true,"consumerId":"graph-merge"});
  });
  it("lehnt ab: consumerId mit falschem Typ", () => {
    expect(S.safeParse({"log":"beispiel","sinceVersion":0,"dryRun":true,"consumerId":12345}).success).toBe(false);
  });
  it("consumerId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"log":"beispiel","sinceVersion":0,"dryRun":true,"consumerId":""})).toEqual({"log":"beispiel","sinceVersion":0,"dryRun":true,"consumerId":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
