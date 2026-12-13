// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-test-report-answer → src/projections/testreport.ts#GraphTestReportAnswerSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { GraphTestReportAnswerSchema as S } from '../../src/projections/testreport.js';

const INHALT_HASH = '7768de0c56c150e17945adc469305caa76e37015311ba05759a9c39c3f004a02';

interface Z { _zod: { def: Record<string, unknown> } }
const bei = (weg: Array<[string, (string | number)?]>): Z =>
  weg.reduce<Z>((s, [art, k]) => {
    const d = s._zod.def;
    if (art === 'getter') return (d.getter as () => Z)();
    return k === undefined ? (d[art] as Z) : (d[art] as Record<string | number, Z>)[k]!;
  }, S as unknown as Z);

describe('Vertrag SCHEMA-test-report-answer', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne requirements", () => {
    expect(S.safeParse({"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("lehnt ab: requirements mit falschem Typ", () => {
    expect(S.safeParse({"requirements":"__falsch__","summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"requirements":["__falsch__"],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[]: lehnt ab ohne reqUid", () => {
    expect(S.safeParse({"requirements":[{"reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[]: lehnt ab: reqUid mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":12345,"reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].reqUid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"requirements":[{"reqUid":"","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("requirements[]: lehnt ab ohne reqName", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[]: lehnt ab: reqName mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":12345,"hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].reqName: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"requirements":[{"reqUid":"beispiel","reqName":"","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"beispiel","reqName":"","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("requirements[]: lehnt ab ohne hasVerifyTrace", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[]: lehnt ab: hasVerifyTrace mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":"__falsch__","passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[]: lehnt ab ohne passed", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[]: lehnt ab: passed mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":"__falsch__","tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[]: lehnt ab ohne tests", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[]: lehnt ab: tests mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":"__falsch__"}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":["__falsch__"]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[]: lehnt ab ohne testUid", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[]: lehnt ab: testUid mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":12345,"testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[].testUid: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("requirements[].tests[]: lehnt ab ohne testName", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[]: lehnt ab: testName mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":12345,"testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[].testName: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("requirements[].tests[]: lehnt ab ohne testRefs", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[]: lehnt ab: testRefs mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":"__falsch__","result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[].testRefs[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":[12345],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[].testRefs[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":[""],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":[""],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("requirements[].tests[].testRefs: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":[],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":[],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("requirements[].tests[]: lehnt ab ohne result", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"]}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[]: lehnt ab: result mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":12345}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("requirements[].tests[].result (Variante 1): nimmt das Beispiel an", () => {
    expect(S.parse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("requirements[].tests[].result (Variante 1): Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","requirements"],["element"],["shape","tests"],["element"],["shape","result"],["options",0]])._zod.def.entries as Record<string, unknown>)).toEqual(["passed","failed","skipped","pending"]);
  });
  it("requirements[].tests[].result (Variante 2): nimmt das Beispiel an", () => {
    expect(S.parse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"not-run"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"not-run"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("requirements[].tests[].result (Variante 2): Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","requirements"],["element"],["shape","tests"],["element"],["shape","result"],["options",1]])._zod.def.values as Record<string, unknown>)).toEqual(["not-run"]);
  });
  it("requirements[].tests: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("requirements: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"requirements":[],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("lehnt ab ohne summary", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("lehnt ab: summary mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":"__falsch__","graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("summary: lehnt ab ohne requirements", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("summary: lehnt ab: requirements mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":"__falsch__","withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("summary: lehnt ab ohne withVerifyTrace", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("summary: lehnt ab: withVerifyTrace mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":"__falsch__","passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("summary: lehnt ab ohne passed", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("summary: lehnt ab: passed mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":"__falsch__","neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("summary: lehnt ab ohne neverRun", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("summary: lehnt ab: neverRun mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":"__falsch__","failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("summary: lehnt ab ohne failed", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("summary: lehnt ab: failed mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":"__falsch__"},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("lehnt ab ohne graphVersion", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("lehnt ab: graphVersion mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":"__falsch__","umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("graphVersion: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":-1,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("graphVersion: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}})).toEqual({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}});
  });
  it("graphVersion: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0.5,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("lehnt ab ohne umfang", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0}).success).toBe(false);
  });
  it("lehnt ab: umfang mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":"__falsch__"}).success).toBe(false);
  });
  it("umfang: lehnt ab ohne art", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("umfang: lehnt ab: art mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":12345,"elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("umfang: lehnt ab: art außerhalb des Enums", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"__ausserhalb__","elemente":1,"ausserhalb":1}}).success).toBe(false);
  });
  it("umfang.art: Werteliste unverändert", () => {
    expect(Object.values(bei([["shape","umfang"],["shape","art"]])._zod.def.entries as Record<string, unknown>)).toEqual(["arbeitsmenge","ganzes-modell"]);
  });
  it("umfang: lehnt ab ohne elemente", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","ausserhalb":1}}).success).toBe(false);
  });
  it("umfang: lehnt ab: elemente mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":"__falsch__","ausserhalb":1}}).success).toBe(false);
  });
  it("umfang: lehnt ab ohne ausserhalb", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1}}).success).toBe(false);
  });
  it("umfang: lehnt ab: ausserhalb mit falschem Typ", () => {
    expect(S.safeParse({"requirements":[{"reqUid":"beispiel","reqName":"beispiel","hasVerifyTrace":true,"passed":true,"tests":[{"testUid":"beispiel","testName":"beispiel","testRefs":["beispiel"],"result":"passed"}]}],"summary":{"requirements":1,"withVerifyTrace":1,"passed":1,"neverRun":1,"failed":1},"graphVersion":0,"umfang":{"art":"arbeitsmenge","elemente":1,"ausserhalb":"__falsch__"}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
