// erzeugt aus dem Modell (graphcode vertragstest) — SCHEMA-mode-machine-coverage → src/kernel/mode-machines.ts#ModeMachineCoverageSchema. Nicht von Hand ändern, neu erzeugen.
import { createHash } from 'node:crypto';
import { describe, it, expect } from 'vitest';
import { z } from 'zod';
import { ModeMachineCoverageSchema as S } from '../../src/kernel/mode-machines.js';

const INHALT_HASH = 'efa942ec3513799cd250f76ac1f9f74a57303ad2ab37bce80f5b2e2f45cf5138';

describe('Vertrag SCHEMA-mode-machine-coverage', () => {
  it("nimmt das Beispiel an", () => {
    expect(S.parse({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}})).toEqual({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}});
  });
  it("lehnt einen Wert ab, der kein Objekt ist", () => {
    expect(S.safeParse("__falsch__").success).toBe(false);
  });
  it("lehnt ab ohne schemas", () => {
    expect(S.safeParse({"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}}).success).toBe(false);
  });
  it("lehnt ab: schemas mit falschem Typ", () => {
    expect(S.safeParse({"schemas":"__falsch__","unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}}).success).toBe(false);
  });
  it("schemas[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"schemas":[12345],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}}).success).toBe(false);
  });
  it("schemas[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"schemas":[""],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}})).toEqual({"schemas":[""],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}});
  });
  it("schemas: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"schemas":[],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}})).toEqual({"schemas":[],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}});
  });
  it("lehnt ab ohne unreadable", () => {
    expect(S.safeParse({"schemas":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}}).success).toBe(false);
  });
  it("lehnt ab: unreadable mit falschem Typ", () => {
    expect(S.safeParse({"schemas":["beispiel"],"unreadable":"__falsch__","withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}}).success).toBe(false);
  });
  it("unreadable[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"schemas":["beispiel"],"unreadable":[12345],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}}).success).toBe(false);
  });
  it("unreadable[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"schemas":["beispiel"],"unreadable":[""],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}})).toEqual({"schemas":["beispiel"],"unreadable":[""],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}});
  });
  it("unreadable: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"schemas":["beispiel"],"unreadable":[],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}})).toEqual({"schemas":["beispiel"],"unreadable":[],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":1}});
  });
  it("lehnt ab ohne withoutSchema", () => {
    expect(S.safeParse({"schemas":["beispiel"],"unreadable":["beispiel"],"unknownLang":{"beispiel":1}}).success).toBe(false);
  });
  it("lehnt ab: withoutSchema mit falschem Typ", () => {
    expect(S.safeParse({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":"__falsch__","unknownLang":{"beispiel":1}}).success).toBe(false);
  });
  it("withoutSchema[]: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":[12345],"unknownLang":{"beispiel":1}}).success).toBe(false);
  });
  it("withoutSchema[]: nimmt Text mit 0 Zeichen an (Untergrenze)", () => {
    expect(S.parse({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":[""],"unknownLang":{"beispiel":1}})).toEqual({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":[""],"unknownLang":{"beispiel":1}});
  });
  it("withoutSchema: nimmt Liste mit 0 Elementen an (Untergrenze)", () => {
    expect(S.parse({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":[],"unknownLang":{"beispiel":1}})).toEqual({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":[],"unknownLang":{"beispiel":1}});
  });
  it("lehnt ab ohne unknownLang", () => {
    expect(S.safeParse({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":["beispiel"]}).success).toBe(false);
  });
  it("lehnt ab: unknownLang mit falschem Typ", () => {
    expect(S.safeParse({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":"__falsch__"}).success).toBe(false);
  });
  it("unknownLang: nimmt einen leeren Record an", () => {
    expect(S.parse({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{}})).toEqual({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{}});
  });
  it("unknownLang{}: lehnt einen Wert vom falschen Typ ab", () => {
    expect(S.safeParse({"schemas":["beispiel"],"unreadable":["beispiel"],"withoutSchema":["beispiel"],"unknownLang":{"beispiel":"__falsch__"}}).success).toBe(false);
  });
  it("Inhalt unverändert", () => {
    expect(createHash('sha256').update(JSON.stringify(z.toJSONSchema(S, { unrepresentable: 'any' }))).digest('hex')).toBe(INHALT_HASH);
  });
});
