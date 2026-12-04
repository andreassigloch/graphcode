// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-mutate-input → src/surface/write.ts#GraphMutateInputSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphMutateInputSchema as S } from '../../src/surface/write.js';

const INHALT_HASH = '91c20f0772c60fc94c8fe70d7da8fffcb2dffbe2bb1b5e6aff31616a95cb2bed';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-mutate-input', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"})).toEqual({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne formatE", () => {
    expect(S.safeParse({"dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"}).success).toBe(false);
  });
  it("lehnt ab: formatE mit falschem Typ", () => {
    expect(S.safeParse({"formatE":12345,"dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"}).success).toBe(false);
  });
  it("formatE: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"formatE":"","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"}).success).toBe(false);
  });
  it("formatE: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"x","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"})).toEqual({"formatE":"x","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"});
  });
  it("nimmt an ohne dryRun (optional)", () => {
    expect(S.parse({"formatE":"beispiel","consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"})).toEqual({"formatE":"beispiel","dryRun":false,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"});
  });
  it("lehnt ab: dryRun mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","dryRun":"__falsch__","consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"}).success).toBe(false);
  });
  it("nimmt an ohne consumerId (optional)", () => {
    expect(S.parse({"formatE":"beispiel","dryRun":true,"skill":"beispiel","baseVersion":0,"violations":"summary"})).toEqual({"formatE":"beispiel","dryRun":true,"consumerId":"mcp-client","skill":"beispiel","baseVersion":0,"violations":"summary"});
  });
  it("lehnt ab: consumerId mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","dryRun":true,"consumerId":12345,"skill":"beispiel","baseVersion":0,"violations":"summary"}).success).toBe(false);
  });
  it("consumerId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"beispiel","dryRun":true,"consumerId":"","skill":"beispiel","baseVersion":0,"violations":"summary"})).toEqual({"formatE":"beispiel","dryRun":true,"consumerId":"","skill":"beispiel","baseVersion":0,"violations":"summary"});
  });
  it("nimmt an ohne skill (optional)", () => {
    expect(S.parse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","baseVersion":0,"violations":"summary"})).toEqual({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","baseVersion":0,"violations":"summary"});
  });
  it("lehnt ab: skill mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":12345,"baseVersion":0,"violations":"summary"}).success).toBe(false);
  });
  it("skill: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"","baseVersion":0,"violations":"summary"}).success).toBe(false);
  });
  it("skill: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"x","baseVersion":0,"violations":"summary"})).toEqual({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"x","baseVersion":0,"violations":"summary"});
  });
  it("nimmt an ohne baseVersion (optional)", () => {
    expect(S.parse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","violations":"summary"})).toEqual({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","violations":"summary"});
  });
  it("lehnt ab: baseVersion mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":"__falsch__","violations":"summary"}).success).toBe(false);
  });
  it("baseVersion: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":-1,"violations":"summary"}).success).toBe(false);
  });
  it("baseVersion: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"})).toEqual({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"});
  });
  it("baseVersion: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0.5,"violations":"summary"}).success).toBe(false);
  });
  it("nimmt an ohne violations (optional)", () => {
    expect(S.parse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0})).toEqual({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"summary"});
  });
  it("lehnt ab: violations mit falschem Typ", () => {
    expect(S.safeParse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":12345}).success).toBe(false);
  });
  it("lehnt ab: violations außerhalb des Enums", () => {
    expect(S.safeParse({"formatE":"beispiel","dryRun":true,"consumerId":"beispiel","skill":"beispiel","baseVersion":0,"violations":"__ausserhalb__"}).success).toBe(false);
  });
  it("violations: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","violations"],["innerType"]])._zod.def.entries as Record<string, unknown>)).toEqual(["summary","full"]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
