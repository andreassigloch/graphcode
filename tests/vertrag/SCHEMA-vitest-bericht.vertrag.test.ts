// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-vitest-bericht → src/projections/verification-report.ts#VitestBerichtSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { VitestBerichtSchema as S } from '../../src/projections/verification-report.js';

const INHALT_HASH = '3492ca358d03d56825cf686d7f2afb19fb9932f9553edebce7f843241364d1a5';

describe('Vertrag SCHEMA-vitest-bericht', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{"status":"beispiel"}]}]})).toEqual({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{"status":"beispiel"}]}]});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne testResults", () => {
    expect(S.safeParse({}).success).toBe(false);
  });
  it("lehnt ab: testResults mit falschem Typ", () => {
    expect(S.safeParse({"testResults":"__falsch__"}).success).toBe(false);
  });
  it("testResults[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"testResults":["__falsch__"]}).success).toBe(false);
  });
  it("testResults[]: lehnt ab ohne name", () => {
    expect(S.safeParse({"testResults":[{"status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{"status":"beispiel"}]}]}).success).toBe(false);
  });
  it("testResults[]: lehnt ab: name mit falschem Typ", () => {
    expect(S.safeParse({"testResults":[{"name":12345,"status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{"status":"beispiel"}]}]}).success).toBe(false);
  });
  it("testResults[].name: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"testResults":[{"name":"","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{"status":"beispiel"}]}]})).toEqual({"testResults":[{"name":"","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{"status":"beispiel"}]}]});
  });
  it("testResults[]: lehnt ab ohne status", () => {
    expect(S.safeParse({"testResults":[{"name":"beispiel","startTime":1,"endTime":1,"assertionResults":[{"status":"beispiel"}]}]}).success).toBe(false);
  });
  it("testResults[]: lehnt ab: status mit falschem Typ", () => {
    expect(S.safeParse({"testResults":[{"name":"beispiel","status":12345,"startTime":1,"endTime":1,"assertionResults":[{"status":"beispiel"}]}]}).success).toBe(false);
  });
  it("testResults[].status: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"testResults":[{"name":"beispiel","status":"","startTime":1,"endTime":1,"assertionResults":[{"status":"beispiel"}]}]})).toEqual({"testResults":[{"name":"beispiel","status":"","startTime":1,"endTime":1,"assertionResults":[{"status":"beispiel"}]}]});
  });
  it("testResults[]: nimmt an ohne startTime (optional)", () => {
    expect(S.parse({"testResults":[{"name":"beispiel","status":"beispiel","endTime":1,"assertionResults":[{"status":"beispiel"}]}]})).toEqual({"testResults":[{"name":"beispiel","status":"beispiel","endTime":1,"assertionResults":[{"status":"beispiel"}]}]});
  });
  it("testResults[]: lehnt ab: startTime mit falschem Typ", () => {
    expect(S.safeParse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":"__falsch__","endTime":1,"assertionResults":[{"status":"beispiel"}]}]}).success).toBe(false);
  });
  it("testResults[]: nimmt an ohne endTime (optional)", () => {
    expect(S.parse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"assertionResults":[{"status":"beispiel"}]}]})).toEqual({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"assertionResults":[{"status":"beispiel"}]}]});
  });
  it("testResults[]: lehnt ab: endTime mit falschem Typ", () => {
    expect(S.safeParse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":"__falsch__","assertionResults":[{"status":"beispiel"}]}]}).success).toBe(false);
  });
  it("testResults[]: nimmt an ohne assertionResults (optional)", () => {
    expect(S.parse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1}]})).toEqual({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1}]});
  });
  it("testResults[]: lehnt ab: assertionResults mit falschem Typ", () => {
    expect(S.safeParse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":"__falsch__"}]}).success).toBe(false);
  });
  it("testResults[].assertionResults[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":["__falsch__"]}]}).success).toBe(false);
  });
  it("testResults[].assertionResults[]: nimmt an ohne status (optional)", () => {
    expect(S.parse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{}]}]})).toEqual({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{}]}]});
  });
  it("testResults[].assertionResults[]: lehnt ab: status mit falschem Typ", () => {
    expect(S.safeParse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{"status":12345}]}]}).success).toBe(false);
  });
  it("testResults[].assertionResults[].status: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{"status":""}]}]})).toEqual({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[{"status":""}]}]});
  });
  it("testResults[].assertionResults: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[]}]})).toEqual({"testResults":[{"name":"beispiel","status":"beispiel","startTime":1,"endTime":1,"assertionResults":[]}]});
  });
  it("testResults: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"testResults":[]})).toEqual({"testResults":[]});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
