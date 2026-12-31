// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-export-marke → src/kernel/export-marker.ts#ExportMarkeSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ExportMarkeSchema as S } from '../../src/kernel/export-marker.js';

const INHALT_HASH = 'c75ff54f820fcbbb2e7ff649869dd1c00b223d0add7118e163e7ba0925e0d6d9';

describe('Vertrag SCHEMA-export-marke', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"liegt":true,"rueckstand":{"since":"beispiel","versionsBehind":1}})).toEqual({"liegt":true,"rueckstand":{"since":"beispiel","versionsBehind":1}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne liegt", () => {
    expect(S.safeParse({"rueckstand":{"since":"beispiel","versionsBehind":1}}).success).toBe(false);
  });
  it("lehnt ab: liegt mit falschem Typ", () => {
    expect(S.safeParse({"liegt":"__falsch__","rueckstand":{"since":"beispiel","versionsBehind":1}}).success).toBe(false);
  });
  it("lehnt ab ohne rueckstand", () => {
    expect(S.safeParse({"liegt":true}).success).toBe(false);
  });
  it("lehnt ab: rueckstand mit falschem Typ", () => {
    expect(S.safeParse({"liegt":true,"rueckstand":"__falsch__"}).success).toBe(false);
  });
  it("rueckstand: nimmt null an", () => {
    expect(S.parse({"liegt":true,"rueckstand":null})).toEqual({"liegt":true,"rueckstand":null});
  });
  it("rueckstand: lehnt ab ohne since", () => {
    expect(S.safeParse({"liegt":true,"rueckstand":{"versionsBehind":1}}).success).toBe(false);
  });
  it("rueckstand: lehnt ab: since mit falschem Typ", () => {
    expect(S.safeParse({"liegt":true,"rueckstand":{"since":12345,"versionsBehind":1}}).success).toBe(false);
  });
  it("rueckstand.since: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"liegt":true,"rueckstand":{"since":"","versionsBehind":1}}).success).toBe(false);
  });
  it("rueckstand.since: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"liegt":true,"rueckstand":{"since":"x","versionsBehind":1}})).toEqual({"liegt":true,"rueckstand":{"since":"x","versionsBehind":1}});
  });
  it("rueckstand: lehnt ab ohne versionsBehind", () => {
    expect(S.safeParse({"liegt":true,"rueckstand":{"since":"beispiel"}}).success).toBe(false);
  });
  it("rueckstand: lehnt ab: versionsBehind mit falschem Typ", () => {
    expect(S.safeParse({"liegt":true,"rueckstand":{"since":"beispiel","versionsBehind":"__falsch__"}}).success).toBe(false);
  });
  it("rueckstand.versionsBehind: lehnt ab: 0 auf der ausgeschlossenen Untergrenze 0", () => {
    expect(S.safeParse({"liegt":true,"rueckstand":{"since":"beispiel","versionsBehind":0}}).success).toBe(false);
  });
  it("rueckstand.versionsBehind: nimmt 1 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"liegt":true,"rueckstand":{"since":"beispiel","versionsBehind":1}})).toEqual({"liegt":true,"rueckstand":{"since":"beispiel","versionsBehind":1}});
  });
  it("rueckstand.versionsBehind: lehnt ab: 1.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"liegt":true,"rueckstand":{"since":"beispiel","versionsBehind":1.5}}).success).toBe(false);
  });
  it("lehnt ab: unbekanntes Zusatzfeld", () => {
    expect(S.safeParse({"liegt":true,"rueckstand":{"since":"beispiel","versionsBehind":1},"__zusatz__":1}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
