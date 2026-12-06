// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-render-sysml-summary → src/surface/sysml-verbs.ts#RenderSysmlSummarySchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { RenderSysmlSummarySchema as S } from '../../src/surface/sysml-verbs.js';

const INHALT_HASH = 'f4fdbf88dc6c426d96364a533080e451a1e54addebe290696e0ffebcc152789b';

describe('Vertrag SCHEMA-render-sysml-summary', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne out", () => {
    expect(S.safeParse({"bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: out mit falschem Typ", () => {
    expect(S.safeParse({"out":12345,"bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("out: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"out":"","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("out: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"x","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]})).toEqual({"out":"x","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]});
  });
  it("lehnt ab ohne bytes", () => {
    expect(S.safeParse({"out":"beispiel","nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab: bytes mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":"__falsch__","nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("bytes: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"out":"beispiel","bytes":-1,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("bytes: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]});
  });
  it("bytes: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0.5,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("lehnt ab ohne nichtExportiert", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0}).success).toBe(false);
  });
  it("lehnt ab: nichtExportiert mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":"__falsch__"}).success).toBe(false);
  });
  it("nichtExportiert[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":["__falsch__"]}).success).toBe(false);
  });
  it("nichtExportiert[]: lehnt ab ohne uid", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"typ":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("nichtExportiert[]: lehnt ab: uid mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":12345,"typ":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("nichtExportiert[].uid: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"","typ":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("nichtExportiert[].uid: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"x","typ":"beispiel","grund":"beispiel"}]})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"x","typ":"beispiel","grund":"beispiel"}]});
  });
  it("nichtExportiert[]: lehnt ab ohne typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","grund":"beispiel"}]}).success).toBe(false);
  });
  it("nichtExportiert[]: lehnt ab: typ mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":12345,"grund":"beispiel"}]}).success).toBe(false);
  });
  it("nichtExportiert[].typ: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"","grund":"beispiel"}]}).success).toBe(false);
  });
  it("nichtExportiert[].typ: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"x","grund":"beispiel"}]})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"x","grund":"beispiel"}]});
  });
  it("nichtExportiert[]: lehnt ab ohne grund", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel"}]}).success).toBe(false);
  });
  it("nichtExportiert[]: lehnt ab: grund mit falschem Typ", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":12345}]}).success).toBe(false);
  });
  it("nichtExportiert[].grund: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":""}]}).success).toBe(false);
  });
  it("nichtExportiert[].grund: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"x"}]})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[{"uid":"beispiel","typ":"beispiel","grund":"x"}]});
  });
  it("nichtExportiert: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"out":"beispiel","bytes":0,"nichtExportiert":[]})).toEqual({"out":"beispiel","bytes":0,"nichtExportiert":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
