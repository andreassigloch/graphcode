// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-function-criticality → packages/contracts/src/se/function-criticality.ts#FunctionCriticalityList. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { FunctionCriticalityList as S } from '@sigloch/contracts/se';

const INHALT_HASH = 'd88ac563218efc04b8f43dcb829bbd35704795127a83f66c2a57ef251ceead62';

describe('Vertrag SCHEMA-function-criticality', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse([{"funcId":"beispiel","funcName":"beispiel","chains":0,"useCases":0}])).toEqual([{"funcId":"beispiel","funcName":"beispiel","chains":0,"useCases":0}]);
  });
  it("lehnt einen Wert ab, der keine Liste ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("[]: lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse(["__falsch__"]).success).toBe(false);
  });
  it("[]: lehnt ab ohne funcId", () => {
    expect(S.safeParse([{"funcName":"beispiel","chains":0,"useCases":0}]).success).toBe(false);
  });
  it("[]: lehnt ab: funcId mit falschem Typ", () => {
    expect(S.safeParse([{"funcId":12345,"funcName":"beispiel","chains":0,"useCases":0}]).success).toBe(false);
  });
  it("[].funcId: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"funcId":"","funcName":"beispiel","chains":0,"useCases":0}])).toEqual([{"funcId":"","funcName":"beispiel","chains":0,"useCases":0}]);
  });
  it("[]: lehnt ab ohne funcName", () => {
    expect(S.safeParse([{"funcId":"beispiel","chains":0,"useCases":0}]).success).toBe(false);
  });
  it("[]: lehnt ab: funcName mit falschem Typ", () => {
    expect(S.safeParse([{"funcId":"beispiel","funcName":12345,"chains":0,"useCases":0}]).success).toBe(false);
  });
  it("[].funcName: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse([{"funcId":"beispiel","funcName":"","chains":0,"useCases":0}])).toEqual([{"funcId":"beispiel","funcName":"","chains":0,"useCases":0}]);
  });
  it("[]: lehnt ab ohne chains", () => {
    expect(S.safeParse([{"funcId":"beispiel","funcName":"beispiel","useCases":0}]).success).toBe(false);
  });
  it("[]: lehnt ab: chains mit falschem Typ", () => {
    expect(S.safeParse([{"funcId":"beispiel","funcName":"beispiel","chains":"__falsch__","useCases":0}]).success).toBe(false);
  });
  it("[].chains: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse([{"funcId":"beispiel","funcName":"beispiel","chains":-1,"useCases":0}]).success).toBe(false);
  });
  it("[].chains: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse([{"funcId":"beispiel","funcName":"beispiel","chains":0,"useCases":0}])).toEqual([{"funcId":"beispiel","funcName":"beispiel","chains":0,"useCases":0}]);
  });
  it("[].chains: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse([{"funcId":"beispiel","funcName":"beispiel","chains":0.5,"useCases":0}]).success).toBe(false);
  });
  it("[]: lehnt ab ohne useCases", () => {
    expect(S.safeParse([{"funcId":"beispiel","funcName":"beispiel","chains":0}]).success).toBe(false);
  });
  it("[]: lehnt ab: useCases mit falschem Typ", () => {
    expect(S.safeParse([{"funcId":"beispiel","funcName":"beispiel","chains":0,"useCases":"__falsch__"}]).success).toBe(false);
  });
  it("[].useCases: lehnt ab: -1 unter der Untergrenze 0", () => {
    expect(S.safeParse([{"funcId":"beispiel","funcName":"beispiel","chains":0,"useCases":-1}]).success).toBe(false);
  });
  it("[].useCases: nimmt 0 an (kleinster erlaubter Wert, Untergrenze 0)", () => {
    expect(S.parse([{"funcId":"beispiel","funcName":"beispiel","chains":0,"useCases":0}])).toEqual([{"funcId":"beispiel","funcName":"beispiel","chains":0,"useCases":0}]);
  });
  it("[].useCases: lehnt ab: 0.5 ist keine ganze Zahl", () => {
    expect(S.safeParse([{"funcId":"beispiel","funcName":"beispiel","chains":0,"useCases":0.5}]).success).toBe(false);
  });
  it("nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse([])).toEqual([]);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
