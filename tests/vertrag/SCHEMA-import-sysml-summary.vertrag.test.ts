// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-import-sysml-summary → src/surface/sysml-verbs.ts#ImportSysmlSummarySchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ImportSysmlSummarySchema as S } from '../../src/surface/sysml-verbs.js';

const INHALT_HASH = '50007cef141ebb232fefcb4ef19334c4e7663c1ee238f417f9333b09da8c403a';

describe('Vertrag SCHEMA-import-sysml-summary', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne datei", () => {
    expect(S.safeParse({"applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: datei mit falschem Typ", () => {
    expect(S.safeParse({"datei":12345,"applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("datei: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"datei":"","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("datei: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"datei":"x","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"x","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("lehnt ab ohne applied", () => {
    expect(S.safeParse({"datei":"beispiel","neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: applied mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":"__falsch__","neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab ohne neu", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: neu mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":"__falsch__","befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("neu: lehnt ab ohne knoten", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("neu: lehnt ab: knoten mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":"__falsch__","kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("neu.knoten: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":-1,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("neu.knoten: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("neu.knoten: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0.5,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("neu: lehnt ab ohne kanten", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("neu: lehnt ab: kanten mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":"__falsch__"},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("neu.kanten: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":-1},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("neu.kanten: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("neu.kanten: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0.5},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab ohne befunde", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: befunde mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":"__falsch__","gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("befunde[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":["__falsch__"],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("befunde[]: lehnt ab ohne ort", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("befunde[]: lehnt ab: ort mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":12345,"schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("befunde[].ort: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("befunde[].ort: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"x","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"x","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("befunde[]: lehnt ab ohne schluesselwort", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("befunde[]: lehnt ab: schluesselwort mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":12345,"grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("befunde[].schluesselwort: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("befunde[]: lehnt ab ohne grund", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("befunde[]: lehnt ab: grund mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":12345}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("befunde[].grund: lehnt ab: Text mit 0 Zeichen (unter der Mindestlänge 1)", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":""}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("befunde[].grund: nimmt Text mit 1 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"x"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"x"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("befunde: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("lehnt ab ohne gate", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: gate mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":"__falsch__","graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate: nimmt null an", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":null,"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":null,"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("gate: lehnt ab ohne success", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate: lehnt ab: success mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":"__falsch__","violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate: lehnt ab ohne violations", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate: lehnt ab: violations mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":"__falsch__"},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate.violations[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":["__falsch__"]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate.violations[]: lehnt ab ohne ruleId", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate.violations[]: lehnt ab: ruleId mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":12345,"severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate.violations[].ruleId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("gate.violations[]: lehnt ab ohne severity", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate.violations[]: lehnt ab: severity mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":12345,"message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate.violations[].severity: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("gate.violations[]: lehnt ab ohne message", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate.violations[]: lehnt ab: message mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":12345}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("gate.violations[].message: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":""}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":""}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("gate.violations: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("lehnt ab ohne graphVersionVorher", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: graphVersionVorher mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":"__falsch__","graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("graphVersionVorher: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":-1,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("graphVersionVorher: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("graphVersionVorher: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0.5,"graphVersionNachher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab ohne graphVersionNachher", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("lehnt ab: graphVersionNachher mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":"__falsch__","exportPath":"beispiel"}).success).toBe(false);
  });
  it("graphVersionNachher: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":-1,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("graphVersionNachher: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":"beispiel"});
  });
  it("graphVersionNachher: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0.5,"exportPath":"beispiel"}).success).toBe(false);
  });
  it("nimmt an ohne exportPath (optional)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0});
  });
  it("lehnt ab: exportPath mit falschem Typ", () => {
    expect(S.safeParse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":12345}).success).toBe(false);
  });
  it("exportPath: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":""})).toEqual({"datei":"beispiel","applied":true,"neu":{"knoten":0,"kanten":0},"befunde":[{"ort":"beispiel","schluesselwort":"beispiel","grund":"beispiel"}],"gate":{"success":true,"violations":[{"ruleId":"beispiel","severity":"beispiel","message":"beispiel"}]},"graphVersionVorher":0,"graphVersionNachher":0,"exportPath":""});
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
